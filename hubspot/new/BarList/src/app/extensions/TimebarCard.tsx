import React, { useCallback, useEffect, useState } from "react";
import { Heading, Text, Flex, StatusTag, hubspot } from "@hubspot/ui-extensions";

/* ============================
   HUBSPOT EXTENSION
============================ */
hubspot.extend(({ runServerlessFunction, context, actions }) => (
  <TimebarCard
    runServerlessFunction={runServerlessFunction}
    objectId={"crm" in context ? context.crm?.objectId : undefined}
    actions={actions}
  />
));

/* ============================
   TYPESl
============================ */
type StageSLA = {
  stageId: string;
  stageName: string;
  fechaFinal: number;
  initialRemaining: number;
  noSla?: boolean;
};

type SLAConfig = {
  label: string;
  dateField?: string;
};

/* ============================
   SLA CONFIG (REUTILIZABLE)
============================ */
const SLA_CONFIG: Record<string, SLAConfig> = {
  "1": {
    label: "",
    dateField: "tiempo_restante_sla"
  },
  "2": {
    label: "",
    dateField: "tiempo_restante_sla_2"
  }
};

/* ============================
   NORMALIZAR SLA
============================ */
const buildStageSla = (r: any): StageSLA | null => {
  if (!r?.stage) return null;

  const config = SLA_CONFIG[r.stage];

  if (!config || !config.dateField || !r[config.dateField]) {
    return {
      stageId: r.stage,
      stageName: "No existe SLA asignado",
      fechaFinal: 0,
      initialRemaining: 0,
      noSla: true
    };
  }

  const now = Date.now();
  const fecha = new Date(r[config.dateField]).getTime();

  return {
    stageId: r.stage,
    stageName: config.label,
    fechaFinal: fecha,
    initialRemaining: Math.max(0, fecha - now)
  };
};

/* ============================
   HOOK SLA (REUTILIZABLE)
============================ */
const useSLA = (
  objectId: string | undefined,
  runServerlessFunction: any
) => {
  const [stageSla, setStageSla] = useState<StageSLA | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchSLA = useCallback(async () => {
    if (!objectId) {
      setLoading(false);
      return;
    }

    try {
      const res = await runServerlessFunction({
        name: "sla",
        parameters: { objectId }
      });

      setStageSla(buildStageSla(res?.response));
    } catch (e) {
      console.error("Error obteniendo SLA:", e);
      setStageSla(null);
    } finally {
      setLoading(false);
    }
  }, [objectId, runServerlessFunction]);

  useEffect(() => {
    fetchSLA();
    
  }, [fetchSLA]);

  return { stageSla, loading,fetchSLA };
};

/* ============================
   MAIN COMPONENT
============================ */
const TimebarCard = ({ runServerlessFunction, objectId, actions }: any) => {
  const { stageSla, loading, fetchSLA } = useSLA(objectId, runServerlessFunction);

  useEffect(() => {
    if (!actions?.onCrmPropertiesUpdate) return;
    const unsubscribe = actions.onCrmPropertiesUpdate(
      ["hs_pipeline_stage"],
      async () => {
        await actions.refreshObjectProperties();
        // Esperamos un momento a que el serverless actualice fechas si es necesario
        setTimeout(() => fetchSLA(), 1000); 
      }
    );
    return () => unsubscribe?.();
  }, [actions, fetchSLA]);

  if (loading) return <Text>Actualizando cronómetro...</Text>;
  if (!stageSla || stageSla.noSla) return <Text>No existe SLA asignado</Text>;

  return (
    <Flex direction="column" gap="sm">
      <Countdown
        key={stageSla.stageId} // Reinicia el componente al cambiar de etapa
        endDate={stageSla.fechaFinal}
        stageId={stageSla.stageId}
      />
    </Flex>
  );
};

/* ============================
   COUNTDOWN GENÉRICO
============================ */
const Countdown = ({
  endDate,
  stageId,
}: {
  endDate: number;
  stageId: string;
}) => {
  const [remaining, setRemaining] = useState(Math.max(0, endDate - Date.now()));
  // Estado para controlar la pausa de 2 segundos
  const [isDelayed, setIsDelayed] = useState(true);

  useEffect(() => {
    // 1. Al montar el componente, esperamos 2 segundos
    const timer = setTimeout(() => {
      setIsDelayed(false);
    }, 2000);

    // 2. Solo iniciamos el intervalo de descuento si NO estamos en delay
    let interval: any;
    if (!isDelayed) {
      interval = setInterval(() => {
        setRemaining(Math.max(0, endDate - Date.now()));
      }, 1000);
    } else {
      // Mientras está en delay, mantenemos el valor inicial actualizado una vez
      setRemaining(Math.max(0, endDate - Date.now()));
    }

    return () => {
      clearTimeout(timer);
      if (interval) clearInterval(interval);
    };
  }, [endDate, isDelayed]);

  const hours = remaining / (1000 * 60 * 60);
  const estado = hours > 1 ? "success" : hours > 0 ? "warning" : "danger";
  
  // Texto visual para indicar que se está activando
  const texto = isDelayed ? "Iniciando..." : hours > 1 ? "A tiempo" : hours > 0 ? "En riesgo" : "Vencido";

  const formatTime = (ms: number) => {
    const total = Math.floor(ms / 1000);
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    const s = total % 60;
    return `${h}h ${m}m ${s}s`;
  };

  return (
    <Flex align="center" gap="md">
      <Heading>
        {remaining > 0 ? formatTime(remaining) : "SLA vencido"}{" "}
        <StatusTag variant={isDelayed ? "info" : estado}>
          {texto}
        </StatusTag>
      </Heading>
    </Flex>
  );
};

export default TimebarCard;