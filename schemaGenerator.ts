import { GoogleGenAI } from "@google/genai";
import { IntentSpec, ArchitectureSpec, SchemaSpec } from "./src/types";

export async function generateSchema(
  intent: IntentSpec,
  architecture: ArchitectureSpec,
  ai: GoogleGenAI | null
): Promise<SchemaSpec> {
  if (!ai) {
    // Return high-quality relational SQL structures
    return {
      tables: [
        {
          name: "users",
          primaryKey: "id",
          fields: [
            { name: "id", type: "UUID", constraints: ["PRIMARY_KEY", "NOT_NULL"] },
            { name: "email", type: "VARCHAR(255)", constraints: ["UNIQUE", "NOT_NULL"] },
            { name: "full_name", type: "VARCHAR(128)", constraints: ["NOT_NULL"] },
            { name: "role", type: "VARCHAR(64)", constraints: ["NOT_NULL"] }
          ]
        },
        {
          name: "contacts",
          primaryKey: "id",
          fields: [
            { name: "id", type: "UUID", constraints: ["PRIMARY_KEY", "NOT_NULL"] },
            { name: "name", type: "VARCHAR(255)", constraints: ["NOT_NULL"] },
            { name: "company", type: "VARCHAR(128)", constraints: ["NOT_NULL"] },
            { name: "email", type: "VARCHAR(255)", constraints: ["UNIQUE"] },
            { name: "stage", type: "VARCHAR(64)", constraints: ["DEFAULT('Lead')"] },
            { name: "assigned_rep_id", type: "UUID", constraints: ["FOREIGN_KEY_USERS"] }
          ]
        }
      ],
      relations: [
        { from: "contacts.assigned_rep_id", to: "users.id", relationType: "MANY_TO_ONE", cascade: "SET_NULL" }
      ]
    };
  }

  const systemInstructions = `
    You are Stage 3 of an AI Software Compiler pipeline: The Schema Generator.
    You map the extracted intent features and layout screens to real PostgreSQL relational schemas.

    Intent spec: ${JSON.stringify(intent, null, 2)}
    Architecture components: ${JSON.stringify(architecture, null, 2)}

    You MUST return JSON matching this exact structure:
    {
      "tables": [
        {
          "name": "Database table name (snake_case)",
          "primaryKey": "The primary key column (e.g., id)",
          "fields": [
            {
              "name": "column_name (snake_case)",
              "type": "VARCHAR(size), INTEGER, DECIMAL(precision, scale), UUID or TIMESTAMP",
              "constraints": ["e.g. PRIMARY_KEY, NOT_NULL, UNIQUE, FOREIGN_KEY_..."]
            }
          ]
        }
      ],
      "relations": [
        {
          "from": "table_name.column_name",
          "to": "other_table_name.column_name",
          "relationType": "MANY_TO_ONE or ONE_TO_MANY",
          "cascade": "CASCADE or SET_NULL"
        }
      ]
    }
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: systemInstructions,
      config: {
        responseMimeType: "application/json",
        temperature: 0.1
      }
    });

    const parsed: SchemaSpec = JSON.parse(response.text?.trim() || "{}");
    return parsed;
  } catch (error) {
    console.warn("SchemaGenerator Gemini error, translating fallback structure", error);
    throw error;
  }
}
