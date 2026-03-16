import { app, HttpRequest, HttpResponseInit, InvocationContext } from '@azure/functions'
import sql from 'mssql'
import { getPool } from '../database.js'

async function saveData(request: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> {
  try {
    const body = await request.json() as Record<string, unknown>

    // Enkel validering
    if (!body || typeof body !== 'object' || !('version' in body) || !('deler' in body)) {
      return {
        status: 400,
        jsonBody: { error: 'Ugyldig data-format. Forventer PromptBibliotekData.' },
      }
    }

    const jsonString = JSON.stringify(body)
    const pool = await getPool()

    // Upsert: oppdater eksisterende rad, eller sett inn ny
    const result = await pool.request()
      .input('data', sql.NVarChar(sql.MAX), jsonString)
      .query(`
        MERGE PromptData AS target
        USING (SELECT 1 AS id) AS source
        ON target.id = source.id
        WHEN MATCHED THEN
          UPDATE SET data = @data, updatedAt = SYSUTCDATETIME()
        WHEN NOT MATCHED THEN
          INSERT (id, data) VALUES (1, @data);
      `)

    context.log(`Data lagret. Rader påvirket: ${result.rowsAffected[0]}`)

    return {
      status: 200,
      jsonBody: { success: true },
    }
  } catch (error) {
    context.error('Feil ved lagring av data:', error)
    return {
      status: 500,
      jsonBody: { error: 'Kunne ikke lagre data til databasen' },
    }
  }
}

app.http('saveData', {
  methods: ['PUT'],
  authLevel: 'anonymous',
  route: 'data',
  handler: saveData,
})
