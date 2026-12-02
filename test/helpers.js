// Hulpfuncties voor de tests
import { app } from '../src/app.js'

// Maakt een service leeg door alle records één voor één te verwijderen
export const clearService = async name => {
  const records = await app.service(name).find({ paginate: false })
  for (const record of records) {
    await app.service(name).remove(record._id)
  }
}

// Een geldig onderhoud om in de tests te gebruiken
export const geldigOnderhoud = () => ({
  merk: 'Mini',
  kilometerstand: 45000,
  datum: '2026-11-15',
  kostprijs: 320.5
})
