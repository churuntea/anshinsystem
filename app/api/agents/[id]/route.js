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
    const { data: agent, error: agentError } = await supabase.from('agents').select('*').eq('id', id).single();

    if (agentError || !agent) {
      return NextResponse.json({ error: 'Agent not found' }, { status: 404 });
    }

    const { data: cases, error: casesError } = await supabase.from('cases').select('*').eq('agent_id', id).order('created_at', { ascending: false });

    if (casesError) throw casesError;

    const formattedCases = cases.map(formatCase);
    const currentCases = formattedCases.filter(c => c.status === '目前委任');
    const pastCases = formattedCases.filter(c => c.status !== '目前委任');

    return NextResponse.json({
      ...agent,
      createdAt: agent.created_at,
      currentCases,
      pastCases
    });
  } catch (error) {
    console.error('Failed to fetch agent:', error);
    return NextResponse.json({ error: 'Failed to fetch agent' }, { status: 500 });
  }
}

export async function PUT(request, { params }) {
  const { id } = await params;
  try {
    const body = await request.json();
    const { name, phone, email, address, notes } = body;

    const { error } = await supabase.from('agents').update({
      name, phone, email, address, notes
    }).eq('id', id);

    if (error) throw error;

    return NextResponse.json({ message: 'Agent updated successfully' });
  } catch (error) {
    console.error('Failed to update agent:', error);
    return NextResponse.json({ error: 'Failed to update agent' }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  const { id } = await params;
  try {
    // Supabase foreign key constraint handles ON DELETE SET NULL, but let's be explicit
    await supabase.from('cases').update({ agent_id: null }).eq('agent_id', id);
    const { error } = await supabase.from('agents').delete().eq('id', id);

    if (error) throw error;

    return NextResponse.json({ message: 'Agent deleted successfully' });
  } catch (error) {
    console.error('Failed to delete agent:', error);
    return NextResponse.json({ error: 'Failed to delete agent' }, { status: 500 });
  }
}

