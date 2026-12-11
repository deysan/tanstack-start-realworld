import { describe, expect, it } from 'vitest'
import { ApiError, errorMessages, errorsOf, isApiErrorBody } from './errors'

describe('errorMessages', () => {
  it('joins field names with their messages', () => {
    expect(
      errorMessages({
        email: ['has already been taken'],
        password: ["can't be blank"],
      }),
    ).toEqual(['email has already been taken', "password can't be blank"])
  })

  it('leaves messages without a field as they are', () => {
    expect(errorMessages({ '': ['The API is unreachable'] })).toEqual([
      'The API is unreachable',
    ])
  })
})

describe('isApiErrorBody', () => {
  it('accepts the RealWorld error shape only', () => {
    expect(isApiErrorBody({ errors: { body: ["can't be blank"] } })).toBe(true)
    expect(isApiErrorBody({ errors: 'nope' })).toBe(false)
    expect(isApiErrorBody({ message: 'Unauthorized' })).toBe(false)
    expect(isApiErrorBody(null)).toBe(false)
  })
})

describe('ApiError', () => {
  it('keeps status and errors and builds a readable message', () => {
    const error = new ApiError(422, { title: ['must be unique'] })
    expect(error.status).toBe(422)
    expect(error.message).toBe('title must be unique')
  })
})

describe('errorsOf', () => {
  it('keeps the field errors of an API error', () => {
    const errors = { body: ["can't be blank"] }
    expect(errorsOf(new ApiError(422, errors))).toEqual(errors)
  })

  it('wraps other errors and ignores no error', () => {
    expect(errorsOf(new Error('Network down'))).toEqual({
      '': ['Network down'],
    })
    expect(errorsOf(null)).toBeUndefined()
  })
})
