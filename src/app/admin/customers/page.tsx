"use client"

import { useEffect, useState } from 'react'
import { Search, Users, Mail, MapPin, Phone } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '@/components/ui/table'
import { useLanguage } from '@/lib/i18n/context'
import { createClient } from '@/lib/supabase/client'
import { Profile } from '@/lib/types'

export default function AdminCustomersPage() {
  const { t, lang } = useLanguage()
  const [customers, setCustomers] = useState<(Profile & { order_count?: number })[]>([])
  const [search, setSearch] = useState('')

  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        const supabase = createClient()
        const { data } = await supabase
          .from('profiles')
          .select('*')
          .eq('role', 'user')
          .order('created_at', { ascending: false })

        if (data) {
          // Fetch order counts
          const enriched = await Promise.all(
            data.map(async (customer) => {
              const { count } = await supabase
                .from('orders')
                .select('id', { count: 'exact', head: true })
                .eq('user_id', customer.id)
              return { ...customer, order_count: count || 0 }
            })
          )
          setCustomers(enriched)
        }
      } catch {
        // demo data
        setCustomers([
          {
            id: '1', email: 'aye.thandar@example.com', full_name: 'Aye Thandar',
            phone: '09 123 456 789', address: 'Yangon', avatar_url: null,
            role: 'user', lang_preference: 'mm', created_at: '2026-01-15', order_count: 5,
          },
          {
            id: '2', email: 'su.hlaing@example.com', full_name: 'Su Su Hlaing',
            phone: '09 987 654 321', address: 'Mandalay', avatar_url: null,
            role: 'user', lang_preference: 'en', created_at: '2026-02-20', order_count: 3,
          },
          {
            id: '3', email: 'thin.aye@example.com', full_name: 'Thin Thin Aye',
            phone: '09 555 666 777', address: 'Naypyidaw', avatar_url: null,
            role: 'user', lang_preference: 'mm', created_at: '2026-03-01', order_count: 1,
          },
        ])
      }
    }
    fetchCustomers()
  }, [])

  const formatDate = (date: string) => new Date(date).toLocaleDateString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric',
  })

  const filteredCustomers = customers.filter(c => {
    if (!search) return true
    const q = search.toLowerCase()
    return (
      c.full_name?.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q) ||
      c.phone?.includes(q)
    )
  })

  return (
    <main className="min-h-screen py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold">{t.admin.customers}</h1>
            <Badge variant="secondary">{customers.length}</Badge>
          </div>
        </div>

        {/* Search */}
        <div className="relative max-w-md mb-6">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by name, email, or phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Customers Table */}
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Customer</TableHead>
                  <TableHead>Contact</TableHead>
                  <TableHead>Address</TableHead>
                  <TableHead>Orders</TableHead>
                  <TableHead>Language</TableHead>
                  <TableHead>Joined</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredCustomers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-10 text-muted-foreground">
                      <Users className="h-8 w-8 mx-auto mb-2" />
                      {lang === 'en' ? 'No customers found' : 'ဖောက်သည် မတွေ့ပါ'}
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredCustomers.map((customer) => (
                    <TableRow key={customer.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="h-9 w-9">
                            <AvatarImage src={customer.avatar_url || ''} />
                            <AvatarFallback className="bg-gradient-to-br from-rose to-lavender text-white text-xs">
                              {customer.full_name?.charAt(0) || customer.email.charAt(0)}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium text-sm">{customer.full_name || '-'}</p>
                            <p className="text-xs text-muted-foreground">{customer.email}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <p className="text-sm">{customer.phone || '-'}</p>
                      </TableCell>
                      <TableCell>
                        <p className="text-sm text-muted-foreground truncate max-w-[200px]">
                          {customer.address || '-'}
                        </p>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="text-xs">
                          {customer.order_count || 0}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-xs">
                          {customer.lang_preference === 'mm' ? 'Myanmar' : 'English'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {formatDate(customer.created_at)}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </main>
  )
}
