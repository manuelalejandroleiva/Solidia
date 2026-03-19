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
  activeSlaName: string;
  activeEndDate: number;
  isCompleted: boolean;
};

/* ============================
   STAGE CONFIG
============================ */
export const estadoPorId: Record<string, string> = {
  "1": "Nuevo (Pipeline de Postventa)",
  "2": "Listo para Asignar (Pipeline de Postventa)",
  "3": "Asignado (Pipeline de Postventa)",
  "1315533137": "En Curso (Pipeline de Postventa)",
  "1315533138": "En Espera de Cliente (Pipeline de Postventa)",
  "1315533139": "En Espera de Proveedor (Pipeline de Postventa)",
  "1315533140": "En Pausa (Pipeline de Postventa)",
  "1315533141": "En Monitoreo (Pipeline de Postventa)",
  "4": "Completado (Pipeline de Postventa)"
};

// Orden exacto del pipeline
const STAGE_ORDER = [
  "1",          // 0: Nuevo
  "2",          // 1: Listo para Asignar
  "3",          // 2: Asignado
  "1315533137", // 3: En Curso
  "1315533138", // 4: En Espera de Cliente
  "1315533139", // 5: En Espera de Proveedor
  "1315533140", // 6: En Pausa
  "1315533141", // 7: En Monitoreo
  "4"           // 8: Completado
];

/* ============================
   NORMALIZAR SLA
============================ */
const buildStageSla = (r: any): StageSLA | null => {
  if (!r?.stage) return null;

  const stageId = r.stage.toString();
  const stageName = estadoPorId[stageId] || "Etapa desconocida";
  const stageIndex = STAGE_ORDER.indexOf(stageId);

  let activeSlaName = "";
  let activeEndDate = 0;
  let isCompleted = false;

  // Si está entre "Nuevo" y "Asignado" -> Le toca el SLA 1
  if (stageIndex >= 0 && stageIndex < 3) {
    activeSlaName = "SLA 1 (Primera Respuesta)";
    // Asegúrate de usar el nombre de variable correcto de tu backend
    const fecha = r.fecha_fin_sla_1 || r.fecha_fin_sla; 
    activeEndDate = fecha ? new Date(fecha).getTime() : 0;
  } 
  // Si está entre "En Curso" y "En Monitoreo" -> Le toca el SLA 2
  else if (stageIndex >= 3 && stageIndex < 8) {
    activeSlaName = "SLA 2 (Resolución)";
    const fecha = r.fecha_fin_sla_2;
    activeEndDate = fecha ? new Date(fecha).getTime() : 0;
  } 
  // Si llegó a "Completado"
  else if (stageIndex === 8) {
    isCompleted = true;
  }

  return {
    stageId,
    stageName,
    activeSlaName,
    activeEndDate,
    isCompleted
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
      console.log("Respuesta Backend:", res?.response);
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
        setTimeout(() => fetchSLA(), 1000); 
      }
    );
    return () => unsubscribe?.();
  }, [actions, fetchSLA]);

  if (loading) return <Text>Actualizando cronómetro...</Text>;
  if (!stageSla) return <Text>Datos de SLA no disponibles.</Text>;

  // Si el ticket ya se cerró
  if (stageSla.isCompleted) {
    return (
      <Flex direction="column" gap="sm">
        <Text format={{ fontWeight: "bold" }}>Estado del SLA</Text>
        <StatusTag variant="success">Ticket Completado - SLAs detenidos</StatusTag>
      </Flex>
    );
  }

  // Renderizamos el SLA que toca según la etapa
  return (
    <Flex direction="column" gap="xs">
      <Text format={{ fontWeight: "bold" }}>{stageSla.activeSlaName}</Text>
      {stageSla.activeEndDate > 0 ? (
        <Countdown endDate={stageSla.activeEndDate} />
      ) : (
        <StatusTag variant="warning">Calculando fecha límite...</StatusTag>
      )}
    </Flex>
  );
};

/* ============================
   COUNTDOWN REPARADO
============================ */
const Countdown = ({ endDate }: { endDate: number }) => {
  const getRemaining = () => {
    if (!endDate || isNaN(endDate)) return 0;
    return Math.max(0, endDate - Date.now());
  };

  const [remaining, setRemaining] = useState(getRemaining());
  const [isDelayed, setIsDelayed] = useState(true);

  useEffect(() => {
    setIsDelayed(true);
    setRemaining(getRemaining());
    const timer = setTimeout(() => setIsDelayed(false), 2000);
    return () => clearTimeout(timer);
  }, [endDate]);

  useEffect(() => {
    if (isDelayed) return; 
    const interval = setInterval(() => {
      setRemaining(getRemaining());
    }, 1000);
    return () => clearInterval(interval);
  }, [isDelayed, endDate]);

  const hours = remaining / (1000 * 60 * 60);
  const estado = hours > 1 ? "success" : hours > 0 ? "warning" : "danger";
  const texto = isDelayed ? "Iniciando..." : hours > 1 ? "A tiempo" : hours > 0 ? "En riesgo" : "Vencido";

  const formatTime = (ms: number) => {
    if (isNaN(ms) || ms <= 0) return "0h 0m 0s";
    const total = Math.floor(ms / 1000);
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    const s = total % 60;
    return `${h}h ${m}m ${s}s`;
  };

  return (
    <Flex align="center" gap="md">
      <Heading>
        {remaining > 0 ? formatTime(remaining) : "SLA vencido"}
      </Heading>
      <StatusTag variant={isDelayed ? "info" : (estado as any)}>
        {texto}
      </StatusTag>
    </Flex>
  );
};

export default TimebarCard;