import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const search = searchParams.get('search') || '';

  try {
    let query = supabase.from('customers').select('*').order('created_at', { ascending: false });

    if (search) {
      query = query.or(`name.ilike.%${search}%,phone.ilike.%${search}%`);
    }

    const { data: customers, error } = await query;

    if (error) throw error;

    // Convert created_at to createdAt for the frontend
    const formattedCustomers = customers.map(c => ({...c, createdAt: c.created_at}));

    return NextResponse.json(formattedCustomers);
  } catch (error) {
    console.error('Failed to fetch customers:', error);
    return NextResponse.json({ error: 'Failed to fetch customers' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { name, phone, email, address, notes } = body;

    const { data, error } = await supabase.from('customers').insert([
      { name, phone, email, address, notes }
    ]).select();

    if (error) throw error;

    return NextResponse.json({ id: data[0].id, message: 'Customer created successfully' }, { status: 201 });
  } catch (error) {
    console.error('Failed to create customer:', error);
    return NextResponse.json({ error: 'Failed to create customer' }, { status: 500 });
  }
}

