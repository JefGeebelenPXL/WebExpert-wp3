import { onderhoud } from './onderhoud/onderhoud.js'
export const services = app => {
  app.configure(onderhoud)

  // All services will be registered here
}
