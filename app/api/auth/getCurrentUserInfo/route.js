// Create function to get user info from db using auth and the actual db if necessary for customStateModal component. 
// Trying to add author info to Innate State to determine editing privileges.
import { auth } from "@/auth";
import clientPromise from "../../../../lib/mongoDBClient";
/**
 * Gets the current logged in user's ID, name, and email.
 * @returns {response: "Success", user: { id: result._id, name: result.name, email: result.email}}
 * On Successful Search
 * 
 * @returns {response: "No User Found"}
 * On a failed search
 */
export async function GET() {
    const session = await auth();
    const client = await clientPromise;
    const db = client.db("test");
    const result = await db
        .collection("users")
        .findOne({ email: session.user.email });

    if (result) {
        return Response.json({response: "Success", user: { id: result._id, name: result.name, email: result.email}});
    } else {
        return Response.json({response: "No User Found"});
    }
}
