import {
	getAspectTooltip,
	prettifyAspects,
} from "@/components/dbu/General/util/headUtil";
import { useState, useEffect } from "react";
import AspectsModal from "@/components/edit/AspectModal";

export interface Aspect {
	name: string;
	level: number;
	maxLevel?: number;
	link?: { name: string; url: string };
	EnhancedSaves?: string;
	innateState?: string;
}
interface AspectsProps {
	aspects: Aspect[] | undefined;
	customAspectNames: string[];
	spanStyle: string;
	aspectsReady: boolean;
	isEditing: boolean;
	pendingChanges: {};
	handleAspectChange: (value: Aspect[]) => void;
}

export default function Aspects({
	aspects,
	customAspectNames,
	spanStyle,
	aspectsReady,
	isEditing,
	pendingChanges,
	handleAspectChange,
}: Readonly<AspectsProps>) {
	const btnStyle =
		"ml-2 gap-1.5 px-3 py-1.5 rounded-md text-sm border border-dbu-text/30 text-dbu-text bg-dbu-bg3/30 hover:border-dbu-header hover:bg-dbu-bg3 hover:text-dbu-header transition-colors";
	const [aspectWindowOpen, setAspectWindowOpen] = useState(false);
	const [enhancedWindowOpen, setEnhancedWindowOpen] = useState(false);
	const [variantOrLinkedWindowOpen, setVariantOrLinkedWindowOpen] = useState(false);
	const [innateStateWindowOpen, setInnateStateWindowOpen] = useState(false);
	const [EnhancedSaveName, setEnhancedSaveName] = useState("");
	const onSave = (newAspects: Aspect[]) => {
		handleAspectChange(newAspects);
		setEnhancedWindowOpen(false);
		setAspectWindowOpen(false);
		setVariantOrLinkedWindowOpen(false);
		setInnateStateWindowOpen(false);
	};

	const toggleAspectWindowState = () => {
		setAspectWindowOpen(!aspectWindowOpen);
	};

	const handleClosingModals = () => {
		if (!enhancedWindowOpen || !variantOrLinkedWindowOpen || !innateStateWindowOpen || !variantOrLinkedWindowOpen)
			setAspectWindowOpen(false);
	};

	const [sortedAspects, setSortedAspects] = useState<Aspect[]>([]);

	useEffect(() => {
		if (aspects) {
			setSortedAspects(prettifyAspects(aspects));
		}
	}, [aspects]);

	if (sortedAspects.length > 0 || isEditing) {
		// Normal Render
		if (!isEditing) {
			return (
				<li>
					<p>
						<span className={spanStyle}>Aspects: </span>{" "}
						{sortedAspects.map((aspect, id) => {
							const lastAspect = id === sortedAspects.length - 1;
							const tooltipHtml = aspectsReady
								? getAspectTooltip(aspect.name)
								: "";
							return (
								<span key={id}>
									<span
										data-tooltip-id="my-tooltip"
										data-tooltip-html={tooltipHtml}
										className="cursor-help"
									>
										<span
											className={`${customAspectNames.includes(aspect.name) ? "underline" : ""}`}
										>
											{aspect.EnhancedSaves
												? aspect.EnhancedSaves
												: aspect.innateState
													? aspect.name +
														" " +
														aspect.innateState
													: aspect.name}
										</span>
									</span>
									{/* Variant/Linked link render */}
									{aspect.link &&
										(aspect.name === "Variant" || aspect.name === "Linked") && (
											<>
												{" "}
												(
												<a
													href={aspect.link.url}
													target="_blank"
													className="text-dbu-link hover:underline"
												>
													{aspect.link.name}
												</a>
												)
											</>
										)}
									{aspect.level !== 0 && (
										<> (LV{aspect.level})</>
									)}
									{!lastAspect && ", "}
								</span>
							);
						})}
					</p>
				</li>
			);
		}

		// Editing Render
		return (
			<>
				<li>
					<p>
						<span className={spanStyle}>Aspects: </span>{" "}
						<button
							type="button"
							className={btnStyle}
							onClick={toggleAspectWindowState}
						>
							<span>Edit</span>
						</button>
					</p>
				</li>
				{aspectWindowOpen && (
					<div className="fixed inset-0 z-50 flex items-center justify-center">
						<AspectsModal
							currentAspects={sortedAspects}
							onSave={onSave}
							closeAspectModal={() => handleClosingModals()}
							enhancedWindowOpen={enhancedWindowOpen}
							setEnhancedWindowOpen={setEnhancedWindowOpen}
							innateStateWindowOpen={innateStateWindowOpen}
							setInnateStateWindowOpen={setInnateStateWindowOpen}
							variantOrLinkedWindowOpen={variantOrLinkedWindowOpen}
							setVariantOrLinkedWindowOpen={setVariantOrLinkedWindowOpen}
							pendingChanges={pendingChanges}
							EnhancedSaveName={EnhancedSaveName}
							setEnhancedSaveName={setEnhancedSaveName}
						/>
					</div>
				)}
			</>
		);
	}
}
