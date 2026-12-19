export interface User {
  _id: string
  name: string
  email: string
  userType: UserType
  createdAt: string
  updatedAt: string
}

export const USER_TYPES = ['user', 'admin'] as const
export type UserType = (typeof USER_TYPES)[number]

// Derived from User, so the fields are defined once. The password is only sent when adding.
export type UserInput = Pick<User, 'name' | 'email' | 'userType'> & {
  password?: string
}
