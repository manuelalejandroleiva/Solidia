import {
  Box,
  Button,
  Checkbox,
  Flex,
  Form,
  Input,
  Select,
  Text,
  TextArea,
} from "@hubspot/ui-extensions";
import React, { useEffect, useMemo, useState } from "react";
import FormInputBox from "./FormInputBox";
import { useFormInput } from "../hooks/useFormInput";
import TestButton from "./TestButton";

const locations = [
  { value: "San Jose del Cabo", label: "San Jose del Cabo" },
  { value: "Corridor", label: "Corridor" },
  { value: "Cabo San Lucas", label: "Cabo San Lucas" },
  { value: "Todos Santos", label: "Todos Santos" },
  { value: "Pescadero", label: "Pescadero" },
  { value: "Cerritos", label: "Cerritos" },
  { value: "La Paz", label: "La Paz" },
  { value: "Pacific", label: "Pacific" },
  { value: "East Cape", label: "East Cape" },
  { value: "La Ribera", label: "La Ribera" },
];
const segments = [
  { value: "Regular", label: "Regular" },
  { value: "Luxury", label: "Luxury" },
  { value: "Home Site", label: "Home Site" },
  { value: "Developer Lot", label: "Developer Lot" },
];

const validSpecificSource = [
  "TALC Campaign",
  "Laiva Campaign",
  "Or Cabo Campaign",
];

export const QualifyForm = ({
  runServerless,
  refreshObjectProperties,
  addAlert,
  owners,
  actions,
  data,
  specific_source,
}) => {
  const isValidCampaing = useMemo(
    () => validSpecificSource.some((c) => c === data.specific_source),
    [data.specific_source],
  );

  const [isRotation, setIsRotation] = useState(true);
  const { formState, handleChange, resetValues } = useFormInput(
    isRotation ? ["location", "segment"] : ["location", "segment", "agent"],
    isValidCampaing && isRotation,
    data?.preferred_area && {
      location: data?.preferred_area,
      segment: data?.client_segment,
    },
  );
  // realty_reps_on_call
  const [realtyReps, setRealtyReps] = useState(false);

  const ownersOption = useMemo(
    () =>
      owners.map((owner) => ({
        value: owner.id,
        label: owner.firstName + " " + owner.lastName,
      })),
    [owners],
  );

  useEffect(() => {
    if (!isValidCampaing) {
      setIsRotation(false);
    }
  }, [isValidCampaing]);

  const handleOnSubmit = async () => {
    const valuesToSend = isRotation
      ? { ...formState.values, isRotation, realtyReps }
      : { ...formState.values, isRotation };
    resetValues();

    console.log(valuesToSend);
    const { status, message } = await runServerless({
      name: "qualifyContact",
      propertiesToSend: ["hs_object_id"],
      parameters: valuesToSend,
    });
    if (status == "SUCCESS") {
      refreshObjectProperties();
      addAlert({ message: "Qualification Success" });
    } else {
      addAlert({ type: "danger", message: "Qualification Failed" });
      console.error("Error executing serverless: ", message);
    }
  };
  const handleClick = () => {
    actions.openIframeModal({
      uri: "https://wikipedia.com/", // this is a relative link. Some links will be blocked since they don't allow iframing
      height: 1000,
      width: 1000,
      title: "Upload Attachment",
      flush: true,
    });
  };

  return (
    <Form onSubmit={handleOnSubmit}>
      <Flex direction="column" justify="center" gap="medium">
        <Flex direction="column" justify="center" gap="small">
          <FormInputBox>
            <Select
              name="location"
              label="Preferred Location"
              required={true}
              value={data.preferred_area || ""}
              placeholder="Select Location"
              options={locations}
              error={formState.errors?.location}
              validationMessage={formState.errors?.location}
              onChange={(v) => handleChange("location", v)}
            />
          </FormInputBox>
          <FormInputBox>
            <Select
              name="segment"
              label="Client Segment"
              required={true}
              placeholder="Select Segment"
              options={segments}
              value={formState.values.segment ?? (data.client_segment || "")}
              error={formState.errors?.segment}
              validationMessage={formState.errors?.segment}
              onChange={(v) => handleChange("segment", v)}
            />
          </FormInputBox>

          <FormInputBox>
            <TextArea
              name="lead_notes"
              label="Lead Notes"
              value={data.lead_notes || ""}
              rows={3}
              // required={true}
              onInput={(v) => handleChange("lead_notes", v)}
              // error={formState.errors?.notes}
              // validationMessage={formState.errors?.notes}
            />
          </FormInputBox>
          {/* <FormInputBox> */}
          {/*   <Button type="button" onClick={handleClick}> */}
          {/*     Add Attachment */}
          {/*   </Button> */}
          {/* </FormInputBox> */}
          <FormInputBox>
            <Flex direction="row" justify="start" gap="small">
              <Text>Assing Agent by Rotation</Text>
              <Checkbox
                checked={!isValidCampaing ? false : isRotation}
                readOnly={!isValidCampaing}
                name="rotation"
                description="Select is rotation"
                onChange={() => setIsRotation((prev) => !prev)}
              />
            </Flex>
          </FormInputBox>
          {!isValidCampaing || !isRotation ? (
            <FormInputBox>
              <Select
                name="agent"
                label="Assigned Client"
                required={!isRotation}
                placeholder="Select Agent"
                options={owners && ownersOption}
                error={formState.errors?.agent}
                validationMessage={formState.errors?.agent}
                onChange={(v) => handleChange("agent", v)}
                // onChange={(value) => {
                //   handleChange("agent", value);
                //   if (value === "") {
                //     handleOnInputError("agent", "Assigned Client is required");
                //     setIsValid(false);
                //   } else {
                //     handleOnInputError("agent", null);
                //     setIsValid(true);
                //   }
                // }}
              />
            </FormInputBox>
          ) : (
            <FormInputBox>
              <Flex direction="row" justify="start" gap="small">
                <Text>Realty Reps on Call</Text>
                <Checkbox
                  checked={realtyReps}
                  name="realty_reps_on_call"
                  description="Select"
                  onChange={() => setRealtyReps((prev) => !prev)}
                />
              </Flex>
            </FormInputBox>
          )}
        </Flex>
        <FormInputBox>
          <Flex direction="row" justify="end" gap="large">
            {/* <Button type="button" onClick={handleClick}> */}
            {/*   Cancel */}
            {/* </Button> */}

            <Button
              type="submit"
              variant="primary"
              disabled={!formState.isValid}
            >
              Qualify
            </Button>
          </Flex>
        </FormInputBox>
      </Flex>
    </Form>
  );
};
