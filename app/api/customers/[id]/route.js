import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

const formatCase = (c) => ({
  ...c,
  customerId: c.customer_id,
  agentId: c.agent_id,
  createdAt: c.created_at
});

export async function GET(request, { params }) {
  const { id } = await params;
  try {
    const { data: customer, error: customerError } = await supabase.from('customers').select('*').eq('id', id).single();

    if (customerError || !customer) {
      return NextResponse.json({ error: 'Customer not found' }, { status: 404 });
    }

    const { data: cases, error: casesError } = await supabase.from('cases').select('*').eq('customer_id', id).order('created_at', { ascending: false });

    if (casesError) throw casesError;

    const formattedCases = cases.map(formatCase);
    const currentCases = formattedCases.filter(c => c.status === '目前委任');
    const pastCases = formattedCases.filter(c => c.status !== '目前委任');

    return NextResponse.json({
      ...customer,
      createdAt: customer.created_at,
      currentCases,
      pastCases
    });
  } catch (error) {
    console.error('Failed to fetch customer:', error);
    return NextResponse.json({ error: 'Failed to fetch customer' }, { status: 500 });
  }
}

export async function PUT(request, { params }) {
  const { id } = await params;
  try {
    const body = await request.json();
    const { name, phone, email, address, notes } = body;

    const { error } = await supabase.from('customers').update({
      name, phone, email, address, notes
    }).eq('id', id);

    if (error) throw error;

    return NextResponse.json({ message: 'Customer updated successfully' });
  } catch (error) {
    console.error('Failed to update customer:', error);
    return NextResponse.json({ error: 'Failed to update customer' }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  const { id } = await params;
  try {
    // Supabase foreign key constraint handles ON DELETE SET NULL, but let's be explicit
    await supabase.from('cases').update({ customer_id: null }).eq('customer_id', id);
    const { error } = await supabase.from('customers').delete().eq('id', id);

    if (error) throw error;

    return NextResponse.json({ message: 'Customer deleted successfully' });
  } catch (error) {
    console.error('Failed to delete customer:', error);
    return NextResponse.json({ error: 'Failed to delete customer' }, { status: 500 });
  }
}

