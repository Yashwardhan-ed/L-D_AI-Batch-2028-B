import { define, str, key } from "../shared/tools.js";
import { universityInformation } from "./data.js";
export const lookup = (topic) =>
  universityInformation.find((x) => x.topic === key(topic))?.information ??
  "Information unavailable";
export const tools = [
  define(
    "get_university_information",
    "Look up one topic: attendance, examination, fees, library, assignments, scholarship. For other topics use their actual name.",
    { topic: str },
    ({ topic }) => lookup(topic),
  ),
];
export const instructions =
  "Call the lookup for every requested university topic, including unknown topics. Use only returned policy facts. Explain implications without inventing penalties, guarantees or exceptions.";
