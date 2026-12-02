import { user } from './users/users.js'
import { onderhoud } from './onderhoud/onderhoud.js'
export const services = app => {
  app.configure(user)

  app.configure(onderhoud)

  // All services will be registered here
}
