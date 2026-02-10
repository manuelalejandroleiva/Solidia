import React, { useEffect, useMemo, useState } from "react";
import {
	Text,
	Flex,
	hubspot,
	Alert,
	LoadingSpinner,
	CrmHostActions,
	UiePlatformActions,
	CrmContext,
	ServerlessFuncRunner,
	Heading,
} from "@hubspot/ui-extensions";
import { Column, TableItems } from "./components/TableItems";

hubspot.extend<"crm.record.tab">(({ context, actions, runServerlessFunction }) => (
	<StaffAgentDirectory context={context} actions={actions} runServerless={runServerlessFunction} />
));

type StaffAgentDirectoryProps = {
	context: CrmContext;
	runServerless: ServerlessFuncRunner;
	actions: CrmHostActions & UiePlatformActions;
};

type AssociatedLineItem = {
	id: string;
	amount: string;
	hs_sku: string;
	quantity: string;
	price: string;
	name: string;
	[key: string]: any;
};

const StaffAgentDirectory = ({ context, runServerless, actions }: StaffAgentDirectoryProps) => {
	const [loading, setLoading] = useState(true);
	const [associatedLineItems, setAssociatedLineItems] = useState<AssociatedLineItem[]>([]);
	const [error, setError] = useState("");

	useEffect(() => {
		runServerless({
			name: "getAssociatedLineItems",
			propertiesToSend: ["hs_object_id"],
			// parameters: { userId },
		})
			.then((res) => {
				if (res.status == "SUCCESS") {
					setAssociatedLineItems(res.response as AssociatedLineItem[]);
				} else {
					setError(res.message);
				}
			})
			.finally(() => {
				setLoading(false);
			});
	}, []);

	if (loading) {
		return (
			<Flex justify="center" gap="small">
				<LoadingSpinner label="fetching associations data" />
				<Text>Fetching line items data...</Text>
			</Flex>
		);
	}

	if (error !== "") {
		return <Alert title="Error">{error}</Alert>;
	}

	const columns: Column<AssociatedLineItem>[] = [
		// {
		// 	key: "name",
		// 	header: "Name",
		// 	render: (item) => <FieldCell item={item.name} />,
		// },
		{ key: "name", header: "Name" },
		{ key: "hs_sku", header: "SKU" },
		{ key: "quantity", header: "Quantity" },
		{ key: "price", header: "Price" },
		{ key: "amount", header: "Amount" },
	];

	return (
		<Flex direction="column" justify="center" align="center" gap="medium">
			<Heading>Ticket Line Items</Heading>
			<TableItems items={associatedLineItems} columns={columns} emptyText="No line items found." />
		</Flex>
	);
};
