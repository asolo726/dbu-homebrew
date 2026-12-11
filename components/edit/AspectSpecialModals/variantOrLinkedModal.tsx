import {useState} from "react";

interface VariantOrLinkedModalProps {
	setVariantOrLinkedWindowOpen: React.Dispatch<React.SetStateAction<boolean>>;
	editedAspects: any;
	setEditedAspects: React.Dispatch<React.SetStateAction<any>>;
	updatingAspect: boolean;
	setUpdatingAspect: React.Dispatch<React.SetStateAction<boolean>>;
    variantOrLinked: string;
}
export default function VariantOrLinkedModal({
	setVariantOrLinkedWindowOpen,
	editedAspects,
	setEditedAspects,
	updatingAspect,
	setUpdatingAspect,
    variantOrLinked
}: VariantOrLinkedModalProps) {
	const onClose = () => {
		setVariantOrLinkedWindowOpen(false);
	}; 
    const onSave = () => {
        const aspectToAdd = {
            name: variantOrLinked,
            level: 0,
            link:{
                name: aspectLinkName,
                url: aspectLinkURL
            }
        }

        const newEditedAspects = [...editedAspects, aspectToAdd];
		setUpdatingAspect(!updatingAspect);
		setEditedAspects(newEditedAspects);
        onClose();
    }
    const [aspectLinkName, setAspectLinkName] = useState("hi")
    const [aspectLinkURL, setAspectLinkURL] = useState("");

	return (
		<div
			className="fixed inset-0 bg-black/80 flex items-center justify-center z-70"
			// onClick={onClose}
		>
			<div
				className="bg-dbu-bg2 border border-dbu-line rounded-lg w-full max-w-3xl mx-4 shadow-2xl overflow-hidden"
				onClick={(e) => e.stopPropagation()}
			>
				{/* Header */}
				<div className="px-6 py-4 border-b border-dbu-line">
					<h1 className="text-2xl text-dbu-header font-semibold flex flex-wrap justify-center">
						Variant / Linked Aspect Editor
					</h1>
				</div>
                {/*Body */}
                <div>
                    <div className="flex flex-col items-center">
                        <span className="italic text-md text-dbu-header">Aspect Preview</span>
                        <span>
                            <span>{`${variantOrLinked} (`}</span>
                            <a className="text-dbu-link" target="_blank" rel="noopener noreferrer" href={`${aspectLinkURL}`}>{aspectLinkName}</a>
                            {")"}    
                        </span>
                    </div>
                    <div className="flex flex-col items-center">
                        <textarea
                            className="mt-3 border-b border-dbu-header field-sizing-content resize-none min-w-70 focus:outline-none focus:ring-0 "
                            onChange={(e) => {
                                setAspectLinkName(
                                    e.target.value
                                )
                            }}
                            placeholder="Name"
                        />
                        <textarea
                            className="my-3 border-b border-dbu-header field-sizing-content resize-none min-w-70 focus:outline-none focus:ring-0"
                            onChange={(e)=>{
                                setAspectLinkURL(
                                    e.target.value
                                )
                            }}
                            placeholder="URL / Link to Page"
                        />
                    </div>
                </div>
                {/* Bottom Bar of Buttons */}
                <div className="px-6 py-4 border-t border-dbu-line flex justify-end gap-2">
					<button
						className="px-4 py-2 rounded border border-dbu-line text-dbu-text hover:border-dbu-header transition-colors"
						onClick={onClose}
					>
						Cancel
					</button>
					<button
						className="px-4 py-2 rounded bg-dbu-link  text-white hover:bg-dbu-link/90 cursor-pointer"
						onClick={() => {
							onSave();
							onClose();
						}}
					>
						Save
					</button>
				</div>
			</div>
		</div>
	);
}
