"use client";
import { useState } from "react";
import { RxChevronRight } from "react-icons/rx";
import Table from "./../dbu/General/table";
import { boxTemplates, createBoxTemplate } from "./util/boxTemplates";

function AbilityPreview({
	type,
	conditionText,
	labelText,
	desc,
	boxTitle,
	listSubtype,
	listItems,
	miniItems,
	listDepth,
	numColumns,
	numRows,
}) {
	const empty = <span className="italic text-dbu-text/30">…</span>;

	if (type === "label") {
		return (
			<p className="text-dbu-text text-md text-left my-1">
				{"–"}
				<span className="font-bold text-dbu-header">
					{labelText.trim() || empty}
				</span>
				{": "}
				{desc.trim() || empty}
			</p>
		);
	}

	if (type === "addendumbox") {
		return (
			<div className="border border-dbu-header/50 rounded">
				<div className="flex items-center gap-2 px-3 py-2 text-sm">
					<RxChevronRight className="shrink-0" />
					<span>{boxTitle.trim() || empty}</span>
				</div>
			</div>
		);
	}

	if (type === "list") {
		const styleType =
			listDepth >= 2 ? "square" : listDepth >= 1 ? "circle" : "disc";
		const ml = `${(listDepth + 1) * 2.5}rem`;
		if (listSubtype === "bold") {
			const filled = miniItems.filter(
				(it) => it.condition.trim() || it.desc.trim(),
			);
			return (
				<ul style={{ marginLeft: ml }}>
					{filled.length === 0 ? (
						<li
							className="my-2 text-dbu-text/30 italic text-sm"
							style={{ listStyleType: styleType }}
						>
							…
						</li>
					) : (
						filled.map((item, i) => (
							<li
								key={i}
								className="my-2 text-dbu-text text-md text-left"
								style={{ listStyleType: styleType }}
							>
								{item.condition.trim() && (
									<span className="font-bold text-dbu-header">
										{item.condition.trim()}:{" "}
									</span>
								)}
								{item.desc}
							</li>
						))
					)}
				</ul>
			);
		}
		const filled = listItems.filter((s) => s.trim());
		return (
			<ul style={{ marginLeft: ml }}>
				{filled.length === 0 ? (
					<li
						className="my-2 text-dbu-text/30 italic text-sm"
						style={{ listStyleType: styleType }}
					>
						…
					</li>
				) : (
					filled.map((item, i) => (
						<li
							key={i}
							className="my-2 text-dbu-text text-md text-left"
							style={{ listStyleType: styleType }}
						>
							{item}
						</li>
					))
				)}
			</ul>
		);
	}

	if (type === "table") {
		const columns = Array.from(
			{ length: numColumns },
			(_, i) => `Column ${i + 1}`,
		);
		const rows = Array.from({ length: numRows }, () =>
			Array(numColumns).fill("placeholder"),
		);
		const tableData = {
			columns: columns,
			rows: rows,
		};
		return (
			<div className="overflow-x-auto">
				<Table tableData={tableData} />
			</div>
		);
	}

	return (
		<p className="text-dbu-text text-md text-left my-1">
			{"(X)-["}
			<span className="font-bold text-dbu-header">
				{conditionText.trim() || empty}
			</span>
			{"]: "}
			{desc.trim() || empty}
		</p>
	);
}

const inputClass =
	"w-full px-3 py-2 rounded-md bg-dbu-bg2 border border-dbu-line text-dbu-text text-sm focus:outline-none focus:border-dbu-header";

export default function AddAbilityModal({ onSave, onClose }) {
	const [type, setType] = useState("condition");
	const [conditionText, setConditionText] = useState("");
	const [labelText, setLabelText] = useState("");
	const [desc, setDesc] = useState("");
	const [boxTitle, setBoxTitle] = useState("");
	const [boxTraitTitle, setBoxTraitTitle] = useState("");
	const [boxTraitDesc, setBoxTraitDesc] = useState("");
	const [listSubtype, setListSubtype] = useState("plain");
	const [listItems, setListItems] = useState([""]);
	const [numColumns, setNumColumns] = useState();
	const [numRows, setNumRows] = useState();
	const [miniItems, setMiniItems] = useState([{ condition: "", desc: "" }]);
	const [listDepth, setListDepth] = useState(0);
	const [selBoxTemplate, setSelBoxTemplate] = useState(null);

	/**
	 * Depending on type of content the user is adding, the code prevent them from adding it if
	 * it fails a specific criteria.
	 * - Label: Labels must have name (i.e, a title).
	 * - Addendum Box: Addendum Boxes must either have:
	 *   - A title
	 *   - A trait with both a title and a description (Open Box)
	 * - List:
	 *   - If adding a standard list, at least one entry in the list needs to have text.
	 *   - If adding an effects list (i.e, a list with labels), there must be at least one entry with a non-empty label.
	 * - Effect: An effect (i.e, an ability for a trait) must have text in the keywords field.
	 */
	const isValid =
		type === "label"
			? labelText.trim() !== ""
			: type === "addendumbox"
				? boxTitle.trim() !== "" ||
					(boxTraitTitle.trim() !== "" && boxTraitDesc.trim() !== "")
				: type === "list"
					? listSubtype === "bold"
						? miniItems.some(
								(it) =>
									it.condition.trim() !== "" ||
									it.desc.trim() !== "",
							)
						: listItems.some((s) => s.trim() !== "")
					: type === "table"
						? numColumns > 0 && numRows > 0
						: conditionText.trim() !== "";

	function handleSave(closeAfterSave = true) {
		if (!isValid) return;
		let ability;
		if (type === "label") {
			ability = { condition: `–${labelText.trim()}`, desc: desc.trim() };
		} else if (type === "addendumbox") {
			ability = {
				addendumBox: {
					boxTitle: boxTitle.trim(),
					body: selBoxTemplate
						? createBoxTemplate(selBoxTemplate).body
						: [],
				},
			};
		} else if (type === "list") {
			const depth = listDepth > 0 ? { sublist: listDepth } : {};
			if (listSubtype === "bold") {
				const filtered = miniItems.filter(
					(it) => it.condition.trim() || it.desc.trim(),
				);
				ability = { miniTraitList: filtered, ...depth };
			} else {
				const filtered = listItems.filter((s) => s.trim());
				ability = { list: filtered, ...depth };
			}
		} else if (type === "table") {
			ability = {
				table: {
					columns: Array.from(
						{ length: numColumns },
						(_, i) => `Column ${i + 1}`,
					),
					rows: Array.from({ length: numRows }, () =>
						Array(numColumns).fill("placeholder"),
					),
				},
			};
		} else {
			ability = { condition: conditionText.trim(), desc: desc.trim() };
		}
		onSave(ability, closeAfterSave);
		if (!closeAfterSave) resetTextFields();
	}

	function resetTextFields() {
		setConditionText("");
		setLabelText("");
		setDesc("");
		setBoxTitle("");
		setBoxTraitTitle("");
		setBoxTraitDesc("");
		setListItems([""]);
		setMiniItems([{ condition: "", desc: "" }]);
		setNumColumns();
		setNumRows();
	}

	function updateListItem(i, val) {
		const next = [...listItems];
		next[i] = val;
		setListItems(next);
	}

	function updateMiniItem(i, field, val) {
		setMiniItems(
			miniItems.map((it, j) => (j === i ? { ...it, [field]: val } : it)),
		);
	}

	const subtypeBtn = (s, label) => (
		<button
			type="button"
			onClick={() => setListSubtype(s)}
			className={`px-3 py-1 rounded text-xs transition-colors ${
				listSubtype === s
					? "bg-dbu-header text-dbu-bg font-semibold"
					: "text-dbu-text hover:text-dbu-header"
			}`}
		>
			{label}
		</button>
	);

	const typeBtn = (t, label) => (
		<button
			type="button"
			onClick={() => setType(t)}
			className={`flex-1 py-2 rounded-md text-sm border transition-colors ${
				type === t
					? "bg-dbu-header text-dbu-bg border-dbu-header font-semibold"
					: "border-dbu-line text-dbu-text hover:border-dbu-header"
			}`}
		>
			{label}
		</button>
	);

	return (
		<div className="fixed inset-0 bg-black/60 flex items-center justify-center z-60">
			<div
				className="bg-dbu-bg2 border border-dbu-line rounded-lg w-full max-w-3xl mx-4 shadow-2xl overflow-hidden"
				onClick={(e) => e.stopPropagation()}
			>
				{/* Header */}
				<div className="px-6 py-4 border-b border-dbu-line">
					<h2 className="text-dbu-header font-semibold">
						Add to Trait?
					</h2>
					<p className="text-xs text-dbu-text/50 mt-0.5">
						Tip: use{" "}
						<code className="text-dbu-header/80">[text](url)</code>{" "}
						in any description for inline hyperlinks, e.g.{" "}
						<code className="text-dbu-header/80">
							(See —[Passive Abilities](url))
						</code>
					</p>
				</div>

				{/* Body */}
				<div className="flex divide-x divide-dbu-line min-h-65">
					{/* Form */}
					<div className="w-1/2 p-6 flex flex-col gap-4">
						<div className="flex gap-2">
							{typeBtn("condition", "Effect")}
							{typeBtn("label", "Label")}
							{typeBtn("list", "List")}
							{typeBtn("addendumbox", "Box")}
							{typeBtn("table", "Table")}
						</div>

						{type === "condition" && (
							<div className="flex flex-col gap-1">
								<label className="text-xs text-dbu-text/50">
									Keywords
								</label>
								<input
									value={conditionText}
									onChange={(e) =>
										setConditionText(e.target.value)
									}
									placeholder="e.g. Passive, Triggered, 1/Encounter..."
									className={inputClass}
								/>
							</div>
						)}

						{type === "label" && (
							<div className="flex flex-col gap-1">
								<label className="text-xs text-dbu-text/50">
									Label Name
								</label>
								<input
									value={labelText}
									onChange={(e) =>
										setLabelText(e.target.value)
									}
									placeholder="e.g. Passive"
									className={inputClass}
								/>
							</div>
						)}

						{type === "list" && (
							<>
								<div className="flex items-center justify-between">
									<label className="text-xs text-dbu-text/50">
										Format
									</label>
									<div className="flex gap-0.5 rounded-md border border-dbu-line p-0.5">
										{subtypeBtn("plain", "Simple List")}
										{subtypeBtn("bold", "Effects List")}
									</div>
								</div>

								<div className="flex flex-col gap-1">
									<label className="text-xs text-dbu-text/50">
										Indent
									</label>
									<select
										value={listDepth}
										onChange={(e) =>
											setListDepth(Number(e.target.value))
										}
										className={inputClass}
									>
										<option value={0}>
											• Disc — Indent 1
										</option>
										<option value={1}>
											◦ Circle — Indent 2
										</option>
										<option value={2}>
											▪ Square — Indent 3
										</option>
									</select>
								</div>

								{listSubtype === "plain" && (
									<div className="flex flex-col gap-2">
										<label className="text-xs text-dbu-text/50">
											Items
										</label>
										{listItems.map((item, i) => (
											<div
												key={i}
												className="flex items-center gap-2"
											>
												<input
													value={item}
													onChange={(e) =>
														updateListItem(
															i,
															e.target.value,
														)
													}
													placeholder={`Item ${i + 1}…`}
													className={`${inputClass} flex-1`}
												/>
												{listItems.length > 1 && (
													<button
														onClick={() =>
															setListItems(
																listItems.filter(
																	(_, j) =>
																		j !== i,
																),
															)
														}
														className="text-red-400 hover:text-red-300 shrink-0 text-lg leading-none"
														title="Remove item"
													>
														×
													</button>
												)}
											</div>
										))}
										<button
											onClick={() =>
												setListItems([...listItems, ""])
											}
											className="text-xs text-dbu-text/50 hover:text-dbu-header text-left"
										>
											+ Add item
										</button>
									</div>
								)}

								{listSubtype === "bold" && (
									<div className="flex flex-col gap-2">
										<label className="text-xs text-dbu-text/50">
											Items
										</label>
										{miniItems.map((item, i) => (
											<div
												key={i}
												className="flex flex-col gap-1 border border-dbu-line/50 rounded p-2 relative"
											>
												{miniItems.length > 1 && (
													<button
														onClick={() =>
															setMiniItems(
																miniItems.filter(
																	(_, j) =>
																		j !== i,
																),
															)
														}
														className="absolute top-1 right-1 text-red-400 hover:text-red-300 text-lg leading-none"
														title="Remove item"
													>
														×
													</button>
												)}
												<input
													value={item.condition}
													onChange={(e) =>
														updateMiniItem(
															i,
															"condition",
															e.target.value,
														)
													}
													placeholder="Name [Keywords]..."
													className={inputClass}
												/>
												<input
													value={item.desc}
													onChange={(e) =>
														updateMiniItem(
															i,
															"desc",
															e.target.value,
														)
													}
													placeholder="Description…"
													className={inputClass}
												/>
											</div>
										))}
										<button
											onClick={() =>
												setMiniItems([
													...miniItems,
													{ condition: "", desc: "" },
												])
											}
											className="text-xs text-dbu-text/50 hover:text-dbu-header text-left"
										>
											+ Add item
										</button>
									</div>
								)}
							</>
						)}

						{type === "addendumbox" && (
							<>
								<div className="flex flex-col gap-1">
									<label className="text-xs text-dbu-text/50">
										Box Title{" "}
										<span className="text-red-400">*</span>
									</label>
									<input
										value={boxTitle}
										onChange={(e) =>
											setBoxTitle(e.target.value)
										}
										placeholder="e.g. Evolved Enhancement"
										className={inputClass}
									/>
									<label className="text-xs text-dbu-text/50">
										Box Template?
									</label>
									<select
										value={selBoxTemplate ?? ""}
										onChange={(e) =>
											setSelBoxTemplate(
												e.target.value || null,
											)
										}
										className={inputClass}
									>
										<option value="">None</option>
										{Object.keys(boxTemplates)
											.sort()
											.map((template) => (
												<option
													key={template}
													value={template}
												>
													{template}
												</option>
											))}
									</select>
								</div>
							</>
						)}

						{type === "table" && (
							<>
								<div className="flex flex-col gap-1">
									<label className="text-xs text-dbu-text/50">
										Number of Columns{" "}
										<span className="text-red-400">*</span>
									</label>
									<input
										value={numColumns}
										onChange={(e) =>
											setNumColumns(
												parseInt(e.target.value) || 0,
											)
										}
										className={inputClass}
										placeholder="e.g. 3"
									/>
								</div>
								<div className="flex flex-col gap-1">
									<label className="text-xs text-dbu-text/50">
										Number of Rows{" "}
										<span className="text-red-400">*</span>
									</label>
									<input
										value={numRows}
										onChange={(e) =>
											setNumRows(
												parseInt(e.target.value) || 0,
											)
										}
										className={inputClass}
										placeholder="e.g. 3"
									/>
								</div>
							</>
						)}

						{type !== "addendumbox" &&
							type !== "list" &&
							type !== "table" && (
								<div className="flex flex-col gap-1">
									<label className="text-xs text-dbu-text/50">
										Description
									</label>
									<textarea
										value={desc}
										onChange={(e) =>
											setDesc(e.target.value)
										}
										placeholder="Ability description…"
										rows={4}
										className={`${inputClass} resize-none`}
									/>
								</div>
							)}
					</div>

					{/* Preview */}
					<div className="w-1/2 p-6 flex flex-col">
						<p className="text-xs text-dbu-text/50 mb-3">Preview</p>
						<div className="bg-dbu-bg3 rounded-md p-4 flex-1">
							<AbilityPreview
								type={type}
								conditionText={conditionText}
								labelText={labelText}
								desc={desc}
								boxTitle={boxTitle}
								listSubtype={listSubtype}
								listItems={listItems}
								miniItems={miniItems}
								listDepth={listDepth}
								numColumns={numColumns}
								numRows={numRows}
							/>
						</div>
					</div>
				</div>

				{/* Footer */}
				<div className="px-6 py-4 border-t border-dbu-line flex justify-end gap-3">
					<button
						onClick={onClose}
						className="px-4 py-2 rounded-md text-sm border border-dbu-line text-dbu-text hover:border-dbu-header transition-colors"
					>
						Cancel
					</button>
					<div class="flex gap-0">
						<button
							onClick={() => handleSave()}
							disabled={!isValid}
							className="px-4 py-2 rounded-l-md text-sm bg-dbu-link text-white hover:bg-dbu-link/90 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
						>
							Add
						</button>
						<button
							onClick={() => handleSave(false)}
							disabled={!isValid}
							className="px-2 py-2 rounded-r-md text-sm bg-dbu-link text-white hover:bg-dbu-link/90 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
						>
							+
						</button>
					</div>
				</div>
			</div>
		</div>
	);
}
