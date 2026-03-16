import { app, HttpRequest, HttpResponseInit, InvocationContext } from '@azure/functions'
import { getPool } from '../database.js'

async function getData(request: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> {
  try {
    const pool = await getPool()
    const result = await pool.request().query('SELECT data FROM PromptData WHERE id = 1')

    if (result.recordset.length === 0) {
      return {
        status: 404,
        jsonBody: { error: 'Ingen data funnet' },
      }
    }

    const data = JSON.parse(result.recordset[0].data)
    return {
      status: 200,
      jsonBody: data,
    }
  } catch (error) {
    context.error('Feil ved henting av data:', error)
    return {
      status: 500,
      jsonBody: { error: 'Kunne ikke hente data fra databasen' },
    }
  }
}

app.http('getData', {
  methods: ['GET'],
  authLevel: 'anonymous',
  route: 'data',
  handler: getData,
})
