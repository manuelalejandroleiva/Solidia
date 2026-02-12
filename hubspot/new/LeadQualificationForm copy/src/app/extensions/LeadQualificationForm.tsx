import React, { useEffect, useState } from "react";
import { Text, Flex, hubspot, Input, Alert, Select, LoadingSpinner, Heading, Button, Box } from "@hubspot/ui-extensions";

import { fieldConfig } from "./components/fields";
import FormInputBox from "./components/FormInputBox";
import { CrmPropertyList } from "@hubspot/ui-extensions/crm";

/* ============================
   HUBSPOT EXTENSION
============================ */
hubspot.extend<"crm.record.tab">(({ context, actions, runServerlessFunction }) => (
	<LeadQualificationForm context={context} actions={actions} runServerless={runServerlessFunction} />
));

/* ============================
   PROPERTIES TO FETCH
============================ */
const propertiesToFetch = ["cantidad_de_usuarios", "budget", "authority", "region", "territorio", "tipo_de_operacion", "bant_score"];

/* ============================
   MQL RULES
============================ */
const MQL_RULES = [
	{
		id: "users_or_multisite",
		label: "Cantidad de usuarios >= 250 o Tipo de operación Multisede",
		check: (form) => +form.cantidad_de_usuarios >= 250 || form.tipo_de_operacion === "Multisede",
		failReason: (form) => {
			if (+form.cantidad_de_usuarios < 250 && form.tipo_de_operacion !== "Multisede") {
				return "Cantidad de usuarios menor a 250 y no es Multisede";
			}
			return null;
		},
	},
	{
		id: "bant_score",
		label: "BANT score >= 4",
		check: (form, properties) => +properties.bant_score >= 4,
		failReason: (form, properties) => (+properties.bant_score < 4 ? "BANT score insuficiente" : null),
	},
];

/* ============================
   COMPONENT
============================ */
const LeadQualificationForm = ({ context, actions, runServerless }) => {
	const { fetchCrmObjectProperties, onCrmPropertiesUpdate, addAlert } = actions;

	const [loading, setLoading] = useState(true);
	const [properties, setProperties] = useState<Record<string, string>>({});
	const [form, setForm] = useState<Record<string, string>>({});
	const [errors, setErrors] = useState<Record<string, string>>({});
	const [submitted, setSubmitted] = useState(false);
	const [fatalError, setFatalError] = useState("");

	/* ============================
     HELPERS
  ============================ */
	const isValidSelectValue = (value, options) => {
		if (!value) return false;
		return options?.some((o) => o.value === value);
	};

	const sanitizeInitialValues = (props) => {
		const sanitized = { ...props };

		fieldConfig.forEach((field) => {
			if (field.type === "select") {
				if (!isValidSelectValue(props[field.name], field.options)) {
					sanitized[field.name] = "";
				}
			} else {
				sanitized[field.name] = props[field.name] ?? "";
			}
		});

		return sanitized;
	};

	/* ============================
     FETCH PROPERTIES
  ============================ */
	useEffect(() => {
		fetchCrmObjectProperties(propertiesToFetch)
			.then((props) => {
				const sanitized = sanitizeInitialValues(props);
				setProperties(sanitized);
				setForm(sanitized);
				setLoading(false);
			})
			.catch(() => {
				setFatalError("Failed to load CRM properties");
				setLoading(false);
			});
	}, []);

	onCrmPropertiesUpdate(propertiesToFetch, (props) => {
		const sanitized = sanitizeInitialValues(props);
		setForm((prev) => ({ ...prev, ...sanitized }));
		setProperties((prev) => ({ ...prev, ...sanitized }));
	});

	/* ============================
     FORM HANDLERS
  ============================ */
	const updateField = (key: string, value: string) => {
		setForm((prev) => ({ ...prev, [key]: value }));

		// clear error on typing
		setErrors((prev) => {
			const { [key]: _, ...rest } = prev;
			return rest;
		});
	};

	/* ============================
     VALIDATION
  ============================ */
	const validateForm = () => {
		const newErrors: Record<string, string> = {};

		fieldConfig.forEach((field) => {
			if (field.type === "select") {
				if (!isValidSelectValue(form[field.name], field.options)) {
					newErrors[field.name] = `${field.label} is required`;
				}
			} else {
				if (!form[field.name]) {
					newErrors[field.name] = `${field.label} is required`;
				}
			}
		});

		setErrors(newErrors);
		setSubmitted(true);

		return Object.keys(newErrors).length === 0;
	};

	/* ============================
     EVALUATE MQL
  ============================ */
	const evaluateMQL = () => {
		const failedReasons: string[] = [];

		const passedAllRules = MQL_RULES.every((rule) => {
			const passed = rule.check(form, properties);
			if (!passed) {
				const reason = rule.failReason(form, properties);
				if (reason) failedReasons.push(reason);
			}
			return passed;
		});

		return {
			isMQL: passedAllRules,
			reasons: failedReasons.length ? failedReasons : ["No cumple ninguna condición de calificación"],
		};
	};

	/* ============================
     SUBMIT
  ============================ */
	const validateProperties = () => {
		let emptyProperties = []; // Array para almacenar las propiedades vacías

		for (let key of propertiesToFetch) {
			if (!properties[key] || properties[key].trim() === "") {
				emptyProperties.push(key); // Si está vacía, la agregamos al array
			}
		}

		if (emptyProperties.length > 0) {
			// Si hay propiedades vacías, mostramos un alert con sus nombres
			addAlert({
				type: "warning",
				message: `Las siguientes propiedades están vacías: ${emptyProperties.join(", ")}`,
			});
			return false;
		}

		return true; // Si no hay propiedades vacías, la validación es exitosa
	};

	const handleSubmit = () => {
		if (!validateForm()) return;

		if (!validateProperties()) {
			return;
		}

		const result = evaluateMQL();

		if (result.isMQL) {
			addAlert({
				type: "success",
				message: "Lead Calificado como MQL",
			});
		} else {
			addAlert({
				type: "warning",
				message: `Lead NO calificado como MQL. Motivos: ${result.reasons.join(" | ")}`,
			});
		}
	};

	/* ============================
     FIELD COMPONENT
  ============================ */
	const Field = ({ config }) => {
		const value = form[config.name];
		const error = errors[config.name];

		const getSelectValue = () => {
			if (!submitted) return value ?? "";
			return isValidSelectValue(value, config.options) ? value : "";
		};

		return (
			<Flex justify="center">
				<Flex direction="column" gap="flush">
					{/* <Text variant="microcopy">{config.label}</Text> */}

					<FormInputBox>
						<Box>
							{config.type === "select" ? (
								<Select
									label={config.label}
									value={getSelectValue()}
									options={config.options}
									error={error}
									validationMessage={error}
									onChange={(v) => updateField(config.name, String(v))}
								/>
							) : (
								<Input
									label={config.label}
									value={value ?? ""}
									error={error}
									validationMessage={error}
									onChange={(v) => updateField(config.name, v)}
									name={""}
								/>
							)}
						</Box>

						{/* {error && <Text variant="microcopy">{error}</Text>} */}
					</FormInputBox>
				</Flex>
			</Flex>
		);
	};

	/* ============================
     RENDER STATES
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

	/* ============================
     RENDER
  ============================ */
	return (
		<Flex direction="column" gap="md" align="center">
			<Heading>Datos del contacto</Heading>

			{fieldConfig.map((field) => (
				<Field key={field.name} config={field} />
			))}
			<FormInputBox>
				<CrmPropertyList properties={["budget", "authority", "needs", "time"]} direction="column" />
			</FormInputBox>
			<Button variant="primary" onClick={handleSubmit}>
				Qualify
			</Button>
		</Flex>
	);
};

export default LeadQualificationForm;
