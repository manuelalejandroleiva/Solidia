import React, { useEffect, useState } from "react";
import {
  Flex,
  hubspot,
  Alert,
  LoadingSpinner,
  Button,
  Box,
} from "@hubspot/ui-extensions";

import {mensajeconfirmacion,multisedeerror,bantscorenotenough,workflowconst} from './file'
import { CrmPropertyList } from "@hubspot/ui-extensions/crm";

/* ============================
   HUBSPOT EXTENSION
============================ */
hubspot.extend<"crm.record.tab">(
  ({ actions, runServerlessFunction }) => (
    <LeadQualificationForm
      actions={actions}
      runServerlessFunction={runServerlessFunction}
    />
  )
);

/* ============================
   PROPERTIES
============================ */
const propertiesToFetch = [
  "cantidad_de_usuarios",
  "tipo_de_operacion",
  "budget",
  "authority",
  "needs",
  "time",
  "region",
  "territorio",
  "bant_score", // se usa solo para validación
];

const propertiesToDisplay = [
  "cantidad_de_usuarios",
  "tipo_de_operacion",
  "budget",
  "authority",
  "needs",
  "time",
  "region",
  "territorio",
];

/* ============================
   REQUIRED FIELDS
============================ */
const REQUIRED_FIELDS = [
  { key: "cantidad_de_usuarios", label: "Cantidad de usuarios" },
  { key: "budget", label: "Budget" },
  { key: "authority", label: "Authority" },
  { key: "region", label: "Región" },
  { key: "territorio", label: "Territorio" },
  { key: "tipo_de_operacion", label: "Tipo de operación" },
  { key: "bant_score", label: "BANT score" },
];

/* ============================
   MQL RULES
============================ */
const MQL_RULES = [
  {
    id: "users_or_multisite",
    check: (form: any) =>
      +form.cantidad_de_usuarios >= 250 || form.tipo_de_operacion === "Multisede",
    failReason: () => multisedeerror,
  },
  {
    id: "bant_score",
    check: (form: any) => +form.bant_score >= 4,
    failReason: () => bantscorenotenough,
  },
];

/* ============================
   COMPONENT
============================ */
const LeadQualificationForm = ({
  actions,
  runServerlessFunction,
}: any) => {
  const { fetchCrmObjectProperties, onCrmPropertiesUpdate, addAlert } = actions;

  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState<Record<string, any>>({});
  const [fatalError, setFatalError] = useState("");

  /* ============================
     FETCH PROPERTIES
  ============================ */
  useEffect(() => {
    fetchCrmObjectProperties(propertiesToFetch)
      .then((props: Record<string, any>) => {
        setForm(props ?? {});
        setLoading(false);
      })
      .catch(() => {
        setFatalError("Failed to load CRM properties");
        setLoading(false);
      });
  }, []);

  onCrmPropertiesUpdate(propertiesToFetch, (props: Record<string, any>) => {
    setForm((prev) => ({ ...prev, ...props }));
  });

  /* ============================
     VALIDATIONS
  ============================ */
  const validateRequiredFields = () => {
    const missing: string[] = [];

    REQUIRED_FIELDS.forEach(({ key, label }) => {
      const value = form[key];
      if (!value || String(value).trim() === "") missing.push(label);
    });

    return missing;
  };

  const evaluateMQL = () => {
    const reasons: string[] = [];
    const isMQL = MQL_RULES.every((rule) => {
      const passed = rule.check(form);
      if (!passed) reasons.push(rule.failReason());
      return passed;
    });
    return { isMQL, reasons };
  };

  /* ============================
     SERVERLESS CALL
     → solo manda workflowId y email
  ============================ */
  const triggerWorkflow = async () => {
    const res = await runServerlessFunction({
      name: "qualifyContact",
      propertiesToSend: ["hs_object_id"],
      parameters: {
        contacto_mql: "true", // ✅ pass as string
        propertyLabel: "Contacto MQL",
      },
    });
    
   
  };

  /* ============================
     SUBMIT
  ============================ */
  const handleSubmit = async () => {
    const missing = validateRequiredFields();
    if (missing.length) {
      addAlert({
        type: "warning",
        message: `Faltan campos obligatorios: ${missing.join(", ")}`,
      });
      return;
    }

    const result = evaluateMQL();

    if (result.isMQL) {
      try {
        await triggerWorkflow(); // workflowId correcto
        addAlert({
          type: "success",
          message: mensajeconfirmacion,
        });
      } catch {
        addAlert({
          type: "danger",
          message: workflowconst,
        });
      }
    } else {
      addAlert({
        type: "warning",
        message: `${result.reasons.join(" | ")}`,
      });
    }
  };

  /* ============================
     RENDER
  ============================ */
  if (loading)
    return (
      <Flex justify="center">
        <LoadingSpinner label="Loading properties..." />
      </Flex>
    );

  if (fatalError) return <Alert title="Error">{fatalError}</Alert>;

  return (
    <Flex direction="column" gap="md" align="center">
      <Box>
        <CrmPropertyList properties={propertiesToDisplay} direction="column" />
      </Box>

      <Button variant="primary" onClick={handleSubmit}>
        Calificar
      </Button>
    </Flex>
  );
};

export default LeadQualificationForm;
