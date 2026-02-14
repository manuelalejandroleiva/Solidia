import React, { useEffect, useState } from "react";
import {
  Flex,
  hubspot,
  Alert,
  LoadingSpinner,
  Button,
  Box,
} from "@hubspot/ui-extensions";
import { CrmPropertyList } from "@hubspot/ui-extensions/crm";

/* ============================
   HUBSPOT EXTENSION
============================ */
hubspot.extend<"crm.record.tab">(
  ({ actions, context,runServerlessFunction }) => (
    <LeadQualificationForm
    runServerlessFunction={runServerlessFunction}
      actions={actions}
      context={context}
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
  "bant_score",
  "email",
  "status", // IMPORTANTE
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
  { key: "needs", label: "Needs" },
  { key: "time", label: "Time" },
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
      +form.cantidad_de_usuarios >= 250 ||
      form.tipo_de_operacion === "Multisede",
    failReason: () =>
      "Cantidad de usuarios menor a 250 y no es Multisede",
  },
  {
    id: "bant_score",
    check: (form: any) => +form.bant_score >= 4,
    failReason: () => "BANT score insuficiente",
  },
];

/* ============================
   COMPONENT
============================ */
const LeadQualificationForm = ({
  actions,
  context,
  runServerlessFunction
}: any) => {
  const {
    fetchCrmObjectProperties,
    onCrmPropertiesUpdate,
    addAlert,
    updateCrmObjectProperties,
  } = actions;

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
      if (!value || String(value).trim() === "") {
        missing.push(label);
      }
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

    if (!result.isMQL) {
      addAlert({
        type: "warning",
        message: `Lead NO es MQL: ${result.reasons.join(" | ")}`,
      });
      return;
    }

    // ⛔ Evitar re-disparo si ya está en known
    if (form.status === "known") {
      addAlert({
        type: "info",
        message: "El workflow ya fue ejecutado para este contacto",
      });
      return;
    }
    const objectId=context.crm?.objectId
    try {
      // ✅ ESTE CAMBIO DISPARA EL WORKFLOW
      const res = await runServerlessFunction({
        name: "qualifyContact",
		propertiesToSend: ["hs_object_id"],
        parameters: { email: form.email },
      });

	  if(res.status === "SUCCESS"){

		  addAlert({
			type: "success",
			message: "workflow ejecutado",
		  });
	  }
    } catch (error) {
      console.error(error);
      addAlert({
        type: "danger",
        message: "Error al actualizar el Status",
      });
    }
  };

  /* ============================
     RENDER
  ============================ */
  if (loading) {
    return (
      <Flex justify="center">
        <LoadingSpinner label="Loading properties..." />
      </Flex>
    );
  }

  if (fatalError) {
    return <Alert title="Error">{fatalError}</Alert>;
  }

  return (
    <Flex direction="column" gap="md" align="center">
      <Box>
        <CrmPropertyList
          properties={propertiesToDisplay}
          direction="column"
        />
      </Box>

      <Button
        variant="primary"
        onClick={handleSubmit}
        disabled={form.status === "known"}
      >
        Qualify
      </Button>
    </Flex>
  );
};

export default LeadQualificationForm;
