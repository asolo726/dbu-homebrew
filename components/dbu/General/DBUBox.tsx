"use client";
import EditableText from "../../edit/EditableText";
import { useLayoutEffect, useRef, useState, useEffect } from "react";
import { RxChevronRight } from "react-icons/rx";
import type { Section as SectionType } from "./Section";
import type { Contributor } from "./Trait";
import Section from "./Section";
import { useEditingState } from "@/components/edit/useEditingState";

export interface DBUBoxProps {
	boxTitle?: string;
	body?: SectionType[];
	path?: string;
	inheritedContributor?: Contributor;
	boxStateKey?: string;
	isOpen?: boolean;
	onOpenChange?: (isOpen: boolean) => void;
}

export default function AddendumBox({
	boxTitle,
	body,
	path,
	inheritedContributor,
	boxStateKey,
	isOpen,
	onOpenChange,
}: Readonly<DBUBoxProps>) {
	const {
		isEditing,
		isContributing,
		pendingChanges = {},
	} = useEditingState();
	const [menuState, setMenuState] = useState(isOpen);
	const [isHovering, setIsHovering] = useState(false);
	// There are special kinds of boxes that should always be open. Such
	// as Signature Techniques, Unique Abilities, etc. A way we can account
	// for this is to check if there's a boxTitle or not.
	const isOpenBox = boxTitle === "";

	// We're adding this ref to allow users to be able to search for content that is in a box
	// with CTRL+F, even if the box is closed. If closed, it'll open when they focus on the search
	// term inside of the box.
	const boxContentRef = useRef<HTMLDivElement>(null);

	// Resolve current traits array from pendingChanges, falling back to prop
	const traitsKey = path ? `${path}.body` : "";
	const currentBody =
		traitsKey && traitsKey in pendingChanges
			? pendingChanges[traitsKey]
			: body;

	const chevron = (
		<RxChevronRight
			className={"stroke-1 shrink-0 transition-transform ".concat(
				menuState
					? isHovering
						? "rotate-45"
						: "rotate-90"
					: isHovering
						? "rotate-45"
						: "rotate-0",
			)}
		/>
	);

	// OpenBoxes should always be open.
	useEffect(() => {
		if (isOpenBox) {
			setMenuState(true);
		}
	}, [isEditing]);

	useLayoutEffect(() => {
		const content = boxContentRef.current;
		if (!content) return;

		const handleBeforeMatch = () => setMenuState(true);
		content.addEventListener("beforematch", handleBeforeMatch);

		if (menuState) content.removeAttribute("hidden");
		else content.setAttribute("hidden", "until-found");

		return () => {
			content.removeEventListener("beforematch", handleBeforeMatch);
		};
	}, [menuState]);

	return (
		<div className="border border-dbu-header">
			{isEditing || isContributing ? (
				<div
					className="flex items-center gap-2 w-full px-3 py-3"
					onMouseEnter={() => setIsHovering(true)}
					onMouseLeave={() => setIsHovering(false)}
				>
					<button
						onClick={() => {
							setMenuState(!menuState);
							onOpenChange?.(!menuState);
						}}
						className="cursor-pointer shrink-0"
					>
						{chevron}
					</button>
					<p className="text-md md:text-lg flex-1">
						<EditableText
							path={path ? `${path}.boxTitle` : undefined}
							value={boxTitle}
						/>
					</p>
				</div>
			) : isOpenBox ? (
				<button className="flex items-center gap-2 w-full text-left px-3 py-3 font-sans" />
			) : (
				<button
					className="flex items-center gap-2 w-full text-left px-3 py-3 cursor-pointer font-sans"
					onClick={() => {
						setMenuState(!menuState);
						onOpenChange?.(!menuState);
					}}
					onMouseEnter={() => setIsHovering(true)}
					onMouseLeave={() => setIsHovering(false)}
				>
					{chevron}
					<p className="text-md md:text-lg">{boxTitle}</p>
				</button>
			)}

			<div ref={boxContentRef} className={menuState ? "px-3 pb-3" : ""}>
				<Section
					body={Array.isArray(currentBody) ? currentBody : []}
					basePath={`${traitsKey}`}
					inheritedContributor={inheritedContributor}
				/>
			</div>
		</div>
	);
}
