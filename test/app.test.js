// For more information about this file see https://dove.feathersjs.com/guides/cli/app.test.html
import assert from 'assert'
import axios from 'axios'
import { app } from '../src/app.js'
import { clearService, geldigOnderhoud } from './helpers.js'

const port = app.get('port')
const appUrl = `http://${app.get('host')}:${port}`

describe('Feathers application tests', () => {
  let server

  before(async () => {
    server = await app.listen(port)
  })

  after(async () => {
    await app.teardown()
  })

  it('starts and shows the index page', async () => {
    const { data } = await axios.get(appUrl)

    assert.ok(data.indexOf('<html lang="en">') !== -1)
  })

  it('shows a 404 JSON error', async () => {
    try {
      await axios.get(`${appUrl}/path/to/nowhere`, {
        responseType: 'json'
      })
      assert.fail('should never get here')
    } catch (error) {
      const { response } = error
      assert.strictEqual(response?.status, 404)
      assert.strictEqual(response?.data?.code, 404)
      assert.strictEqual(response?.data?.name, 'NotFound')
    }
  })

  // End-to-end tests via REST: registreren, inloggen en de routes met token
  describe('REST met authenticatie', () => {
    const gebruiker = { email: 'test@test.be', password: 'geheim123' }
    let token
    let headers

    before(async () => {
      await clearService('users')
      await clearService('onderhoud')

      // registreren
      await axios.post(`${appUrl}/users`, gebruiker)

      // inloggen en de token bewaren
      const { data } = await axios.post(`${appUrl}/authentication`, {
        strategy: 'local',
        ...gebruiker
      })
      token = data.accessToken
      headers = { Authorization: `Bearer ${token}` }
    })

    it('geeft een token na inloggen', () => {
      assert.ok(token)
    })

    it('weigert inloggen met een fout wachtwoord (401)', async () => {
      try {
        await axios.post(`${appUrl}/authentication`, {
          strategy: 'local',
          email: gebruiker.email,
          password: 'fout'
        })
        assert.fail('should never get here')
      } catch (error) {
        assert.strictEqual(error.response?.status, 401)
      }
    })

    const routesZonderToken = [
      ['GET', '/onderhoud'],
      ['GET', '/onderhoud/64b000000000000000000000'],
      ['POST', '/onderhoud'],
      ['PATCH', '/onderhoud/64b000000000000000000000'],
      ['DELETE', '/onderhoud/64b000000000000000000000']
    ]

    routesZonderToken.forEach(([method, url]) => {
      it(`geeft 401 voor ${method} ${url} zonder token`, async () => {
        try {
          await axios({ method, url: `${appUrl}${url}`, data: geldigOnderhoud() })
          assert.fail('should never get here')
        } catch (error) {
          assert.strictEqual(error.response?.status, 401)
        }
      })
    })

    it('doorloopt POST, GET, PATCH en DELETE met token', async () => {
      // POST
      const created = await axios.post(`${appUrl}/onderhoud`, geldigOnderhoud(), { headers })
      assert.strictEqual(created.status, 201)
      const id = created.data._id

      // GET alle
      const all = await axios.get(`${appUrl}/onderhoud`, { headers })
      assert.strictEqual(all.data.total, 1)

      // GET één
      const one = await axios.get(`${appUrl}/onderhoud/${id}`, { headers })
      assert.strictEqual(one.data.merk, 'Mini')

      // PATCH
      const patched = await axios.patch(`${appUrl}/onderhoud/${id}`, { kostprijs: 400 }, { headers })
      assert.strictEqual(patched.data.kostprijs, 400)

      // DELETE
      const removed = await axios.delete(`${appUrl}/onderhoud/${id}`, { headers })
      assert.strictEqual(removed.data._id, id)
    })

    it('geeft 400 bij ongeldige data met token', async () => {
      try {
        await axios.post(`${appUrl}/onderhoud`, { ...geldigOnderhoud(), merk: 'A' }, { headers })
        assert.fail('should never get here')
      } catch (error) {
        assert.strictEqual(error.response?.status, 400)
      }
    })
  })
})
