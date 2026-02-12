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
  