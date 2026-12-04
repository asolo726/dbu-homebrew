import clientPromise from "../../../lib/mongoDBClient";

export async function POST(request) {
	try {
		const { state } = await request.json();

		const client = await clientPromise;
		const db = client.db("Main");
		const collection = db.collection("aspects");

		const filter = { title: "Innate States" };
		const newEntry = {
			$push: {
				customInnateStates: state,
			},
		};

		const result = await collection.updateOne(filter, newEntry);

		return Response.json({
			response: "Success",
			result: result,
		});
	} catch (error) {
		console.error("POST /api/addCustomInnateState error", error);
		return Response.json({ response: "Server error", result: null });
	}
}
