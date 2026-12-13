'use client'

import { useEffect, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Eye, EyeOff, KeyRound, Lock, ShieldCheck, Database, Server } from 'lucide-react'
import { toast } from 'sonner'
import api from '@/lib/api'
import { useAuthStore } from '@/lib/store/authStore'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

interface AdminProfile {
  id: string
  email: string
  name: string
  role_name?: string
  updated_at?: string
}

export default function AdminAccountSecurityPage() {
  const qc = useQueryClient()
  const { setAuth } = useAuthStore()

  const { data: profile } = useQuery<AdminProfile>({
    queryKey: ['admin-credentials'],
    queryFn: async () => {
      const { data } = await api.get('/admin/credentials')
      return data?.data
    },
  })

  const [name, setName] = useState('')
  const [newEmail, setNewEmail] = useState('')
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPasswords, setShowPasswords] = useState(false)

  useEffect(() => {
    if (profile) {
      setName(profile.name || 'NVC Admin')
      setNewEmail(profile.email || '')
    }
  }, [profile])

  const updateMutation = useMutation({
    mutationFn: async () => {
      if (!currentPassword) {
        throw new Error('Please enter your current password to confirm changes.')
      }
      if (newPassword && newPassword.length < 8) {
        throw new Error('New password must be at least 8 characters long.')
      }
      if (newPassword && newPassword !== confirmPassword) {
        throw new Error('New password and confirmation do not match.')
      }

      const payload: Record<string, string> = {
        current_password: currentPassword,
        name: name.trim(),
        new_email: newEmail.trim().toLowerCase(),
      }
      if (newPassword.trim()) {
        payload.new_password = newPassword.trim()
      }

      const res = await api.put('/admin/credentials', payload)
      return res.data?.data
    },
    onSuccess: (data) => {
      if (data?.user && data?.accessToken) {
        setAuth(
          data.user,
          {
            access_token: data.accessToken,
            refresh_token: data.refreshToken,
          },
          true
        )
      }
      qc.invalidateQueries({ queryKey: ['admin-credentials'] })
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
      toast.success('Admin ID & password updated! Use your new credentials on next login.')
    },
    onError: (err: unknown) => {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        (err as Error)?.message ||
        'Failed to update admin credentials'
      toast.error(msg)
    },
  })

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-3xl font-manrope font-bold text-nvc-navy">
          Admin Login ID &amp; Security
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Change your Admin login email (ID), display name, and password securely.
        </p>
      </div>

      {/* Credentials Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault()
          updateMutation.mutate()
        }}
        className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 space-y-5"
      >
        <div className="flex items-center justify-between border-b border-gray-100 pb-3">
          <div className="flex items-center gap-2 text-nvc-navy font-manrope font-bold">
            <ShieldCheck className="w-5 h-5 text-nvc-gold" />
            <span>Update Admin Credentials</span>
          </div>
          <button
            type="button"
            onClick={() => setShowPasswords((v) => !v)}
            className="text-xs font-medium text-nvc-blue hover:underline flex items-center gap-1"
          >
            {showPasswords ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            {showPasswords ? 'Hide Passwords' : 'Show Passwords'}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label>Admin Display Name *</Label>
            <Input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="NVC Admin"
              className="mt-1"
            />
          </div>
          <div>
            <Label>Admin Login ID (Email) *</Label>
            <Input
              type="email"
              required
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              placeholder="admin@company.com"
              className="mt-1"
            />
          </div>
        </div>

        <div className="pt-2 border-t border-gray-100 space-y-4">
          <div>
            <Label>Current Password (Required to Authorize Changes) *</Label>
            <div className="relative mt-1">
              <Lock className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <Input
                type={showPasswords ? 'text' : 'password'}
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Enter current admin password"
                className="pl-9"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label>New Password (Optional, min 8 characters)</Label>
              <div className="relative mt-1">
                <KeyRound className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <Input
                  type={showPasswords ? 'text' : 'password'}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Leave blank to keep current password"
                  className="pl-9"
                />
              </div>
            </div>
            <div>
              <Label>Confirm New Password</Label>
              <Input
                type={showPasswords ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter new password"
                className="mt-1"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <Button type="submit" variant="gold" disabled={updateMutation.isPending}>
            {updateMutation.isPending ? 'Saving...' : 'Save New Admin ID / Password'}
          </Button>
        </div>
      </form>

      {/* Where credentials are saved + Vault guidance */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 space-y-4 text-sm text-gray-700">
        <h2 className="font-manrope font-bold text-lg text-nvc-navy flex items-center gap-2">
          <Database className="w-5 h-5 text-nvc-blue" />
          Where Credentials Are Saved &amp; Using a Vault
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-lg bg-gray-50 border border-gray-200 space-y-1.5">
            <p className="font-semibold text-nvc-navy">1. Admin ID &amp; Password Storage</p>
            <p className="text-xs leading-relaxed text-gray-600">
              Your admin password is <strong>never stored in plain text</strong>. It is hashed with{' '}
              <code>bcryptjs</code> (12 salt rounds) and stored as <code>password_hash</code> in the{' '}
              <code>users</code> table inside SQLite (<code>backend/data/nvc.db</code>).
            </p>
          </div>
          <div className="p-4 rounded-lg bg-gray-50 border border-gray-200 space-y-1.5">
            <p className="font-semibold text-nvc-navy flex items-center gap-1.5">
              <Server className="w-4 h-4 text-nvc-gold" />
              2. Vault for API Keys &amp; Secrets
            </p>
            <p className="text-xs leading-relaxed text-gray-600">
              Runtime secrets (<code>JWT_SECRET</code>, <code>JWT_REFRESH_SECRET</code>, payment/OTP/Shiprocket API keys) can be injected from a secrets vault such as{' '}
              <strong>HashiCorp Vault</strong>, <strong>Infisical</strong>, or <strong>AWS Secrets Manager</strong> via environment variables instead of keeping raw keys on disk.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
