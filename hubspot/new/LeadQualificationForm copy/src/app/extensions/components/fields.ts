export const fieldConfig = [
    {
      name: "cantidad_de_usuarios",
      label: "Cantidad de usuarios",
      type: "input",
    },
    {
      name: "tipo_de_operacion", // ✅ internal name real
      label: "Tipo de operación",
      type: "select",
      options: [
        { label: "Multisede", value: "Multisede" },
        { label: "Sede Única", value: "Sede Unica" },
      ],
    },
    {
      name: "needs", // ✅ internal name real
      label: "Needs",
      type: "select",
      options: [
        { label: "Dolor general, sin urgencia o sin impacto definido", value: "Dolor general, sin urgencia o sin impacto definido" },
        { label: "Necesidad validada con impacto en negocio(costo,riesgo,eficiencia)", value: "Necesidad validada con impacto en negocio(costo,riesgo,eficiencia)", },
        { label: "Dolor critico y urgente prioridad actual del cliente", value: "Necesidad validada, con impacto en negocio y urgencia definida" },
      
      ],
    },
    {
      name: "time", // ✅ internal name real
      label: "Time",
      type: "select",
      options: [
        { label: "Sin claridad de tiempo o proceso de compras", value: "Sin claridad de tiempo o proceso de compras" },
        { label: "Horizonte de decision largo(de 6 meses en adelante)", value: "Horizonte de decision largo(de 6 meses en adelante)", },
        { label: "Decision en meno 6 meses, proceso atractivo y prioritario", value: "Decision en meno 6 meses, proceso atractivo y prioritario" },
      
      ],
    },
    {
      name: "budget",
      label: "Budget",
      type: "select",
      options: [
        { label: "No se sabe si existe un presupuesto", value: "No se sabe si existe un presupuesto" },
        { label: "Existe la posibilidad de presupuesto pero no esta aprovado", value: "Existe la posibilidad de presupuesto pero no esta aprovado" },
        { label: "Presupuesto identificado o asignado preliminarmente", value: "Presupuesto identificado o asignado preliminarmente" },
      ],
    },
    {
      name: "authority",
      label: "Authority",
      type: "select",
      options: [
        { label: "No se sabe quien decide o influye o es un contacto tactico operativo", value: "No se sabe quien decide o influye o es un contacto tactico operativo" },
        { label: "Contacto influyente validado que participa en el proceso", value: "Contacto influyente validado que participa en el proceso" },
        { label: "Decisor Final o acceso directo al decisor confirmado", value: "Decisor Final o acceso directo al decisor confirmado" },
      ],
    },
    {
      name: "region",
      label: "Región",
      type: "select",
        options: [
            { label: "Norte", value: "norte" },
            { label: "Noroeste", value: "noroeste" },
            { label: "Noreste", value: "noreste" },
            { label: "Occidente", value: "occidente" },
            { label: "Bajío", value: "bajio" },
            { label: "Centro", value: "centro" },
            { label: "Zona Metropolitana CDMX", value: "zona_metropolitana_cdmx" },
            { label: "Golfo", value: "golfo" },
            { label: "Sur", value: "sur" },
            { label: "Sureste", value: "sureste" }
        ],
    },
    {
      name: "territorio",
      label: "Territorio",
      type: "select",
      options: [
        { label: "Ciudad de México (CDMX)", value: "cdmx" },
        { label: "Estado de México", value: "estado_de_mexico" },
        { label: "Nayarit", value: "nayarit" },
        
        { label: "Jalisco", value: "jalisco" },
        { label: "Nuevo León", value: "nuevo_leon" },
        { label: "Coahuila", value: "coahuila" },
        { label: "Querétaro", value: "queretaro" },
        { label: "Puebla", value: "puebla" },
        { label: "Guanajuato", value: "guanajuato" },
        { label: "Yucatán", value: "yucatan" },
        { label: "Quintana Roo (Cancún)", value: "quintana_roo_cancun" },
        { label: "Baja California", value: "baja_california" },
        { label: "Baja California Sur", value: "baja_california_sur" },
        { label: "Sonora", value: "sonora" },
        { label: "Chihuahua", value: "chihuahua" },
        { label: "Sinaloa", value: "sinaloa" },
        { label: "Veracruz", value: "veracruz" },
        { label: "Tamaulipas", value: "tamaulipas" },
        { label: "Michoacán", value: "michoacan" },
        { label: "Oaxaca", value: "oaxaca" },
        { label: "Chiapas", value: "chiapas" }
      ],
    },
  ];
  