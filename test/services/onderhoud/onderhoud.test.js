// Unit tests voor de service onderhoud: CRUD en validatie
import assert from 'assert'
import { app } from '../../../src/app.js'
import { clearService, geldigOnderhoud } from '../../helpers.js'

describe('onderhoud service', () => {
  const service = app.service('onderhoud')

  beforeEach(async () => {
    await clearService('onderhoud')
  })

  it('registered the service', () => {
    assert.ok(service, 'Registered the service')
  })

  describe('create', () => {
    it('maakt een geldig onderhoud aan', async () => {
      const result = await service.create(geldigOnderhoud())
      assert.ok(result._id)
      assert.strictEqual(result.merk, 'Mini')
      assert.strictEqual(result.kilometerstand, 45000)
    })

    // Elke validatieregel uit onderhoud.schema.js moet een BadRequest geven
    const ongeldig = [
      ['een te kort merk', { merk: 'A' }],
      ['een te lang merk', { merk: 'x'.repeat(31) }],
      ['een negatieve kilometerstand', { kilometerstand: -5 }],
      ['een kilometerstand met komma', { kilometerstand: 100.5 }],
      ['een ongeldige datum', { datum: 'gisteren' }],
      ['een negatieve kostprijs', { kostprijs: -1 }],
      ['een onbekend veld', { kleur: 'rood' }]
    ]

    ongeldig.forEach(([omschrijving, fout]) => {
      it(`weigert ${omschrijving}`, async () => {
        await assert.rejects(() => service.create({ ...geldigOnderhoud(), ...fout }), {
          name: 'BadRequest'
        })
      })
    })

    it('weigert een onderhoud zonder merk', async () => {
      const { merk, ...zonderMerk } = geldigOnderhoud()
      await assert.rejects(() => service.create(zonderMerk), { name: 'BadRequest' })
    })
  })

  describe('find en get', () => {
    it('vindt alle onderhoudsbeurten', async () => {
      await service.create(geldigOnderhoud())
      await service.create({ ...geldigOnderhoud(), merk: 'Volvo' })
      const result = await service.find({ paginate: false })
      assert.strictEqual(result.length, 2)
    })

    it('haalt één onderhoud op via zijn id', async () => {
      const created = await service.create(geldigOnderhoud())
      const result = await service.get(created._id)
      assert.strictEqual(result.merk, 'Mini')
    })

    it('geeft NotFound voor een onbestaand id', async () => {
      await assert.rejects(() => service.get('64b000000000000000000000'), { name: 'NotFound' })
    })
  })

  describe('patch', () => {
    it('past de kostprijs aan', async () => {
      const created = await service.create(geldigOnderhoud())
      const result = await service.patch(created._id, { kostprijs: 400 })
      assert.strictEqual(result.kostprijs, 400)
      assert.strictEqual(result.merk, 'Mini')
    })

    it('weigert een ongeldige patch', async () => {
      const created = await service.create(geldigOnderhoud())
      await assert.rejects(() => service.patch(created._id, { kilometerstand: -10 }), {
        name: 'BadRequest'
      })
    })
  })

  describe('remove', () => {
    it('verwijdert een onderhoud', async () => {
      const created = await service.create(geldigOnderhoud())
      await service.remove(created._id)
      await assert.rejects(() => service.get(created._id), { name: 'NotFound' })
    })
  })
})
