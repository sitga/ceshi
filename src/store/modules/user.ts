import { defineStore } from 'pinia'
import { login as loginApi, getUserInfo } from '@/api/user'
import { setToken, removeToken, setUser, removeUser, getToken } from '@/utils/storage'
import type { UserInfo } from '@/types'

interface UserState {
  token: string | null
  userInfo: UserInfo | null
}

export const useUserStore = defineStore('user', {
  state: (): UserState => ({
    token: getToken(),
    userInfo: null
  }),

  actions: {
    async login(username: string, password: string) {
      const res = await loginApi({ username, password })
      this.token = res.token
      this.userInfo = res.userInfo
      setToken(res.token)
      setUser(res.userInfo)
      return res
    },

    async getUserInfo() {
      const res = await getUserInfo()
      this.userInfo = res as UserInfo
      return res
    },

    logout() {
      this.token = null
      this.userInfo = null
      removeToken()
      removeUser()
    }
  }
})
