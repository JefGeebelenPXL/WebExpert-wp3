// // For more information about this file see https://dove.feathersjs.com/guides/cli/service.schemas.html
import { resolve } from '@feathersjs/schema'
import { Type, getValidator, querySyntax } from '@feathersjs/typebox'
import { ObjectIdSchema } from '@feathersjs/typebox'
import { dataValidator, queryValidator } from '../../validators.js'

// Main data model schema
export const onderhoudSchema = Type.Object(
  {
    _id: ObjectIdSchema(),
    merk: Type.String({ minLength: 2, maxLength: 30 }),
    kilometerstand: Type.Integer({ minimum: 0, maximum: 2000000 }),
    datum: Type.String({ format: 'date' }),
    kostprijs: Type.Number({ minimum: 0 })
  },
  { $id: 'Onderhoud', additionalProperties: false }
)
export const onderhoudValidator = getValidator(onderhoudSchema, dataValidator)
export const onderhoudResolver = resolve({})

export const onderhoudExternalResolver = resolve({})

// Schema for creating new entries
export const onderhoudDataSchema = Type.Pick(onderhoudSchema, ['merk', 'kilometerstand', 'datum', 'kostprijs'], {
  $id: 'OnderhoudData'
})
export const onderhoudDataValidator = getValidator(onderhoudDataSchema, dataValidator)
export const onderhoudDataResolver = resolve({})

// Schema for updating existing entries
export const onderhoudPatchSchema = Type.Partial(onderhoudSchema, {
  $id: 'OnderhoudPatch'
})
export const onderhoudPatchValidator = getValidator(onderhoudPatchSchema, dataValidator)
export const onderhoudPatchResolver = resolve({})

// Schema for allowed query properties
export const onderhoudQueryProperties = Type.Pick(onderhoudSchema, ['_id', 'merk', 'kilometerstand', 'datum', 'kostprijs'])
export const onderhoudQuerySchema = Type.Intersect(
  [
    querySyntax(onderhoudQueryProperties),
    // Add additional query properties here
    Type.Object({}, { additionalProperties: false })
  ],
  { additionalProperties: false }
)
export const onderhoudQueryValidator = getValidator(onderhoudQuerySchema, queryValidator)
export const onderhoudQueryResolver = resolve({})
