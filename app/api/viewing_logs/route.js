import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

// GET all viewing logs, or filter by customer_id / case_id
export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const customerId = searchParams.get('customer_id');
  const caseId = searchParams.get('case_id');

  try {
    let query = supabase
      .from('viewing_logs')
      .select(`
        *,
        cases ( id, title, address, price ),
        agents ( id, name )
      `)
      .order('viewing_date', { ascending: false });

    if (customerId) query = query.eq('customer_id', customerId);
    if (caseId) query = query.eq('case_id', caseId);

    const { data, error } = await query;
    if (error) throw error;

    return NextResponse.json(data);
  } catch (error) {
    console.error('Failed to fetch viewing logs:', error);
    return NextResponse.json({ error: 'Failed to fetch viewing logs' }, { status: 500 });
  }
}

// POST a new viewing log
export async function POST(request) {
  try {
    const body = await request.json();
    const { customerId, caseId, agentId, viewingDate, feedback, intentionLevel } = body;

    if (!customerId || !caseId || !viewingDate) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const { data, error } = await supabase.from('viewing_logs').insert([
      {
        customer_id: customerId,
        case_id: caseId,
        agent_id: agentId || null,
        viewing_date: viewingDate,
        feedback: feedback || '',
        intention_level: intentionLevel || '普通'
      }
    ]).select();

    if (error) throw error;

    return NextResponse.json(data[0], { status: 201 });
  } catch (error) {
    console.error('Failed to create viewing log:', error);
    return NextResponse.json({ error: 'Failed to create viewing log' }, { status: 500 });
  }
}
