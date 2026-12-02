// For more information about this file see https://dove.feathersjs.com/guides/cli/service.html
import { authenticate } from '@feathersjs/authentication'

import { hooks as schemaHooks } from '@feathersjs/schema'
import {
  onderhoudDataValidator,
  onderhoudPatchValidator,
  onderhoudQueryValidator,
  onderhoudResolver,
  onderhoudExternalResolver,
  onderhoudDataResolver,
  onderhoudPatchResolver,
  onderhoudQueryResolver
} from './onderhoud.schema.js'
import { OnderhoudService, getOptions } from './onderhoud.class.js'

export const onderhoudPath = 'onderhoud'
export const onderhoudMethods = ['find', 'get', 'create', 'patch', 'remove']

export * from './onderhoud.class.js'
export * from './onderhoud.schema.js'

// A configure function that registers the service and its hooks via `app.configure`
export const onderhoud = app => {
  // Register our service on the Feathers application
  app.use(onderhoudPath, new OnderhoudService(getOptions(app)), {
    // A list of all methods this service exposes externally
    methods: onderhoudMethods,
    // You can add additional custom events to be sent to clients here
    events: []
  })
  // Initialize hooks
  app.service(onderhoudPath).hooks({
    around: {
      all: [
        authenticate('jwt'),
        schemaHooks.resolveExternal(onderhoudExternalResolver),
        schemaHooks.resolveResult(onderhoudResolver)
      ]
    },
    before: {
      all: [
        schemaHooks.validateQuery(onderhoudQueryValidator),
        schemaHooks.resolveQuery(onderhoudQueryResolver)
      ],
      find: [],
      get: [],
      create: [
        schemaHooks.validateData(onderhoudDataValidator),
        schemaHooks.resolveData(onderhoudDataResolver)
      ],
      patch: [
        schemaHooks.validateData(onderhoudPatchValidator),
        schemaHooks.resolveData(onderhoudPatchResolver)
      ],
      remove: []
    },
    after: {
      all: []
    },
    error: {
      all: []
    }
  })
}
