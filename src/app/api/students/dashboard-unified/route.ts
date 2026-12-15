import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import jwt from 'jsonwebtoken'
import { getAuthSecret } from '@/lib/auth-secret'

export const dynamic = 'force-dynamic'

// Usar cliente seguro do Supabase
const supabase = supabaseAdmin

async function verifyStudentToken(token: string): Promise<unknown> {
  try {

    const decoded = jwt.verify(
      token,
      getAuthSecret()
    ) as unknown

    if (!decoded.studentId && !decoded.id) {
      return null
    }

    return decoded
  } catch (error) {
    console.error('Erro ao verificar token:', error)
    return null
  }
}

export async function GET(request: NextRequest) {
  try {
    console.log('🎓 Student Dashboard Unified - Iniciando')

    const authHeader = request.headers.get('authorization')
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json(
        { message: 'Token não fornecido' },
        { status: 401 }
      )
    }

    const token = authHeader.substring(7)
    const studentAuth = await verifyStudentToken(token)

    if (!studentAuth) {
      return NextResponse.json(
        { message: 'Token inválido' },
        { status: 401 }
      )
    }

    const studentId = studentAuth.studentId || studentAuth.id

    // Verificar se temos configuração do Supabase
    const hasSupabaseConfig = process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY

    if (!hasSupabaseConfig) {
      return NextResponse.json({ message: 'Banco de dados não configurado no servidor' }, { status: 503 })
    }

    try {
      // Tentar buscar dados reais do Supabase
      console.log('🔍 Tentando buscar dados reais do Supabase...')

      // 1. Buscar dados do perfil do estudante
      const { data: student, error: studentError } = await supabase
        .from('students')
        .select('*')
        .eq('id', studentId)
        .single()

      if (studentError) {
        console.warn('Estudante não encontrado:', studentError.message)
        return NextResponse.json({ message: 'Estudante não encontrado' }, { status: 404 })
      }

      console.log('👤 Estudante encontrado:', student.name)

      // 2. Buscar atendimentos do estudante
      console.log('🔍 Buscando atendimentos para student_id:', studentId)
      const { data: attendances, error: attendancesError } = await supabase
        .from('attendances')
        .select('*')
        .eq('student_id', studentId)
        .order('scheduled_date', { ascending: false })

      if (attendancesError) {
        console.error('❌ Erro ao buscar atendimentos:', attendancesError)
      } else {
        console.log(`✅ Encontrados ${attendances?.length || 0} atendimentos`)
      }

      // 2.1. Buscar atendimentos fiscais do estudante
      const { data: fiscalAppointments, error: fiscalError } = await supabase
        .from('fiscal_appointments')
        .select('*')
        .eq('assigned_student_id', studentId)
        .order('created_at', { ascending: false })

      if (fiscalError) {
        console.error('❌ Erro ao buscar atendimentos fiscais:', fiscalError)
      }

      // 3. Buscar progresso em treinamentos
      const { data: trainingProgress, error: trainingError } = await supabase
        .from('student_training_progress')
        .select(`
          *,
          trainings:training_id (
            id,
            title,
            description,
            duration_minutes,
            difficulty,
            topics,
            is_mandatory
          )
        `)
        .eq('student_id', studentId)

      if (trainingError) {
        console.error('❌ Erro ao buscar treinamentos:', trainingError)
      }

      // 4. Buscar avaliações recentes
      const { data: evaluations, error: evaluationsError } = await supabase
        .from('student_evaluations')
        .select('*')
        .eq('student_id', studentId)
        .order('evaluation_date', { ascending: false })
        .limit(5)

      if (evaluationsError) {
        console.error('❌ Erro ao buscar avaliações:', evaluationsError)
      }

      // 4.1. Buscar feedbacks de atendimentos fiscais
      const { data: fiscalFeedbacks, error: fiscalFeedbacksError } = await supabase
        .from('fiscal_appointment_feedbacks')
        .select(`
          rating,
          comment,
          created_at,
          fiscal_appointments!inner(assigned_student_id)
        `)
        .eq('fiscal_appointments.assigned_student_id', studentId)
        .order('created_at', { ascending: false })

      if (fiscalFeedbacksError) {
        console.error('❌ Erro ao buscar feedbacks fiscais:', fiscalFeedbacksError)
      } else {
        console.log(`✅ Encontrados ${fiscalFeedbacks?.length || 0} feedbacks de atendimentos fiscais`)
      }

      // 5. Calcular estatísticas (incluindo atendimentos fiscais)
      const regularAttendances = attendances?.length || 0
      const fiscalAttendancesCount = fiscalAppointments?.length || 0
      const totalAttendances = regularAttendances + fiscalAttendancesCount

      const completedRegular = attendances?.filter(a => a.status === 'CONCLUIDO').length || 0
      const completedFiscal = fiscalAppointments?.filter(a => a.status === 'CONCLUIDO').length || 0
      const completedAttendances = completedRegular + completedFiscal

      // Calcular avaliação média (atendimentos regulares + feedbacks fiscais)
      const regularRatings = attendances?.filter(a => a.client_satisfaction_rating) || []
      const fiscalRatings = fiscalFeedbacks?.filter(f => f.rating) || []

      const sumRegularRatings = regularRatings.reduce((sum, a) => sum + (a.client_satisfaction_rating || 0), 0)
      const sumFiscalRatings = fiscalRatings.reduce((sum, f) => sum + (f.rating || 0), 0)

      const totalRatingsCount = regularRatings.length + fiscalRatings.length
      const avgRating = totalRatingsCount > 0
        ? (sumRegularRatings + sumFiscalRatings) / totalRatingsCount
        : 0

      console.log('📊 Avaliações:', {
        regularRatings: regularRatings.length,
        fiscalRatings: fiscalRatings.length,
        totalRatings: totalRatingsCount,
        avgRating: Math.round(avgRating * 10) / 10
      })

      const totalTrainings = trainingProgress?.length || 0
      const completedTrainings = trainingProgress?.filter(tp => tp.is_completed).length || 0

      const avgPerformanceScore = evaluations?.length > 0
        ? evaluations.reduce((sum, e) => sum + (e.overall_score || 0), 0) / evaluations.length
        : 0

      const successRate = totalAttendances > 0 ? Math.round((completedAttendances / totalAttendances) * 100) : 0

      // 6. Formatar dados para o frontend
      const formattedAttendances = attendances?.map(attendance => ({
        id: attendance.id,
        protocol: attendance.protocol,
        client_name: attendance.client_name,
        client_email: attendance.client_email,
        client_phone: attendance.client_phone,
        service_type: attendance.service_type,
        service_description: attendance.service_description,
        scheduled_date: attendance.scheduled_date,
        scheduled_time: attendance.scheduled_time,
        status: attendance.status,
        urgency: attendance.urgency,
        is_online: attendance.is_online,
        client_satisfaction_rating: attendance.client_satisfaction_rating,
        supervisor_validation: attendance.supervisor_validation
      })) || []

      const formattedTrainings = trainingProgress?.map(progress => ({
        id: progress.id,
        training_id: progress.training_id,
        is_completed: progress.is_completed,
        score: progress.score,
        started_at: progress.started_at,
        completed_at: progress.completed_at,
        training: {
          id: progress.trainings?.id,
          title: progress.trainings?.title,
          description: progress.trainings?.description,
          duration_minutes: progress.trainings?.duration_minutes,
          difficulty: progress.trainings?.difficulty,
          topics: progress.trainings?.topics || [],
          is_mandatory: progress.trainings?.is_mandatory
        }
      })) || []

      const formattedFiscalAppointments = fiscalAppointments?.map(apt => ({
        id: apt.id,
        protocol: apt.protocol,
        service_type: apt.service_type,
        service_title: apt.service_title,
        service_category: apt.service_category,
        client_name: apt.client_name,
        client_email: apt.client_email,
        client_phone: apt.client_phone,
        client_cpf: apt.client_cpf,
        address_city: apt.address_city,
        address_state: apt.address_state,
        urgency_level: apt.urgency_level,
        preferred_date: apt.preferred_date,
        preferred_time: apt.preferred_time,
        preferred_period: apt.preferred_period,
        status: apt.status,
        client_notes: apt.client_notes,
        internal_notes: apt.internal_notes,
        service_details: apt.service_details,
        created_at: apt.created_at,
        updated_at: apt.updated_at,
        confirmed_at: apt.confirmed_at,
        scheduled_at: apt.scheduled_at,
        completed_at: apt.completed_at
      })) || []

      const result = {
        profile: {
          id: student.id,
          name: student.name,
          email: student.email,
          phone: student.phone,
          course: student.course,
          semester: student.semester,
          registrationNumber: student.registration_number,
          specializations: student.specializations || [],
          status: student.status,
          document: student.document,
          university: student.university,
          lastLogin: student.last_login,
          createdAt: student.created_at
        },
        stats: {
          totalAttendances,
          completedAttendances,
          avgRating: Math.round(avgRating * 10) / 10,
          completedTrainings,
          totalTrainings,
          avgPerformanceScore: Math.round(avgPerformanceScore * 10) / 10,
          successRate
        },
        attendances: formattedAttendances,
        trainings: formattedTrainings,
        recentEvaluations: evaluations || [],
        fiscalAppointments: formattedFiscalAppointments
      }

      console.log('✅ Dashboard com dados reais processado:', {
        studentName: student.name,
        studentId: student.id,
        totalAttendances,
        completedAttendances,
        totalFiscalAppointments: fiscalAppointments?.length || 0,
        successRate: `${successRate}%`
      })

      return NextResponse.json(result)

    } catch (supabaseError) {
      console.error('Erro ao consultar o banco:', supabaseError)
      return NextResponse.json({ message: 'Falha ao consultar o banco de dados' }, { status: 502 })
    }

  } catch (error) {
    console.error('💥 Erro no dashboard unificado:', error)
    return NextResponse.json(
      { message: 'Erro interno do servidor', error: String(error) },
      { status: 500 }
    )
  }
}