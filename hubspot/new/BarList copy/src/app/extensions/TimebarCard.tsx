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
   TYPES
============================ */
type StageSLA = {
  stageId: string;
  stageName: string;
  fechaFinal: number;
  remainingMs?: number; 
  noSla?: boolean;
};

/* ============================
   STAGE CONFIG
============================ */
const STAGE_LABELS: Record<string, string> = {
  "1307448756": "Asignando",
  "1307700751": "En Curso",
  "1307700752": "Planeado",
  "1307700753": "Iniciado",
  "1307700754": "En Espera del Cliente",
  "1307700755": "En Espera de Materiales",
  "1307700756": "Resolución Temporal",
  "1307700757": "En Espera de Ventas",
  "1307700758": "En Espera de Preventa",
};

const STAGE_ORDER = Object.keys(STAGE_LABELS);

/* ============================
   NORMALIZAR SLA
============================ */
const buildStageSla = (r: any): StageSLA | null => {
  if (!r?.stage) return null;

  const stageId = r.stage;
  const stageName = STAGE_LABELS[stageId] || "Etapa cerrada";
  const stageIndex = STAGE_ORDER.indexOf(stageId);

  let rawFecha: string | undefined;
  if (stageIndex === 0) {
    rawFecha = r.fecha_fin_sla;
  } else if (stageIndex >= 1) {
    rawFecha = r[`fecha_fin_sla_${stageIndex + 1}`];
  }

  if (!rawFecha) {
    return { stageId, stageName, fechaFinal: 0, noSla: true };
  }

  return {
    stageId,
    stageName,
    fechaFinal: new Date(rawFecha).getTime(),
    remainingMs: r.tiempo_restante_manual || undefined, 
  };
};

/* ============================
   HOOK SLA
============================ */
const useSLA = (objectId: string | undefined, runServerlessFunction: any) => {
  const [stageSla, setStageSla] = useState<StageSLA | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchSLA = useCallback(async () => {
    if (!objectId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const res = await runServerlessFunction({
        name: "sla",
        parameters: { objectId },
      });
      console.log(res)
      setStageSla(buildStageSla(res?.response));
    } catch (err) {
      console.error("Error obteniendo SLA:", err);
      setStageSla(null);
    } finally {
      setLoading(false);
    }
  }, [objectId, runServerlessFunction]);

  useEffect(() => {
    fetchSLA();
  }, [fetchSLA]);

  return { stageSla, loading, fetchSLA };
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
  if (!stageSla || stageSla.noSla) return <Text>SLA Pausado</Text>;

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
   COUNTDOWN CON AUTO-DESCONGELADO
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