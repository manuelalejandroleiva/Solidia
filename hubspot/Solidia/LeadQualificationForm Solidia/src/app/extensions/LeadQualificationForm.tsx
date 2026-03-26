import React, { useEffect, useState } from "react";
import {
  Flex,
  hubspot,
  Alert,
  LoadingSpinner,
  Button,
  Box,
} from "@hubspot/ui-extensions";

import {
  mensajeconfirmacion,
  multisedeerror,
  bantscorenotenough,
  workflowconst,
  camposobligatorios,
} from "./file";

import { CrmPropertyList } from "@hubspot/ui-extensions/crm";
import TimedAlert from "./Alert";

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
  "firstname",
  "lastname",
  "phone",
  "email",
  "presupuesto_acorde_al_rango_del_desarrollo",
  "tiempo_de_compra",
  "pago_al_contado",
  "credito_pre_autorizado",
  "interes_en_un_desarrollo",
];

const propertiesToDisplay = [
  "firstname",
  "lastname",
  "phone",
  "email",
  "presupuesto_acorde_al_rango_del_desarrollo",
  "tiempo_de_compra",
  "pago_al_contado",
  "credito_pre_autorizado",
  "interes_en_un_desarrollo",
];

/* ============================
   REQUIRED FIELDS
============================ */
const REQUIRED_FIELDS = [
  { key: "firstname", label: "Primer Nombre" },
  { key: "lastname", label: "Ultimo Nombre" },
  { key: "phone", label: "Telefono" },
  { key: "email", label: "Email" },
  { key: "presupuesto_acorde_al_rango_del_desarrollo", label: "Presupuesto acorde al rango de desarrollo" },
  { key: "tiempo_de_compra", label: "Tiempo de compra" },
  { key: "pago_al_contado", label: "Pago al contado" },
  { key: "credito_pre_autorizado", label: "Credito preautorizado" },
  { key: "interes_en_un_desarrollo", label: "Interes en un desarrollo" },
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
  const [warningMsg, setWarningMsg] = useState<string | null>(null);
  type AlertType = "warning" | "success" | "danger" | "info";
  const [typeAlert, setTypeAlert] = useState<AlertType>("warning");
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
     SERVERLESS
  ============================ */
  const triggerWorkflow = async () => {
    await runServerlessFunction({
      name: "qualifyContact",
      propertiesToSend: ["hs_object_id"],
      parameters: {
        contacto_mql: "true",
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
      setWarningMsg(`${camposobligatorios}: ${missing.join(", ")}`);
      setTypeAlert("warning");
      return;
    }

    const result = evaluateMQL();

    if (result.isMQL) {
      try {
        await triggerWorkflow();
        setWarningMsg(mensajeconfirmacion);
        setTypeAlert("success");
        return;
      } catch {
        setWarningMsg(workflowconst);
        setTypeAlert("danger");
        return;
      }
    } else {
      setWarningMsg(result.reasons.join(" | "));
      setTypeAlert("danger");
      return;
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
    <Flex direction="column" gap="lg" align="stretch">
      {warningMsg && (
        <TimedAlert
          type={typeAlert}
          title={typeAlert === "success" ? "Éxito" : "Error de validación"}
          message={warningMsg}
          duration={10000}
          onClose={() => setWarningMsg(null)}
        />
      )}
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