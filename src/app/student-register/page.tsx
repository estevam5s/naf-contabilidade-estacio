'use client'

import React from 'react'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Eye, EyeOff, User, GraduationCap, MapPin, PhoneCall, Check, CheckCircle, CalendarDays, ShieldCheck, Loader2, ArrowRight, ArrowLeft } from 'lucide-react'
import MainNavigation from '@/components/MainNavigation'
import Link from 'next/link'
import { getSemestersForCourse, getCourseInfo } from '@/config/courseDurations'
import { loadTurnstile, ensureHuman, TURNSTILE_SITE_KEY } from '@/lib/turnstile-client'

interface StudentData {
  email: string
  password: string
  confirmPassword: string
  name: string
  phone: string
  document: string
  course: string
  semester: string
  registrationNumber: string
  birthDate: string
  address: {
    street: string
    number: string
    complement: string
    neighborhood: string
    city: string
    state: string
    zipcode: string
  }
  emergencyContact: {
    name: string
    phone: string
    relationship: string
  }
}

export default function StudentRegister() {
  const router = useRouter()

  useEffect(() => { loadTurnstile(); }, [])
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [loadingCep, setLoadingCep] = useState(false)
  const [cepError, setCepError] = useState('')

  // Calcular ano e semestre atual para cadastro
  const now = new Date()
  const currentYear = now.getFullYear()
  const currentMonth = now.getMonth() + 1 // 1-12
  const currentSemester = currentMonth <= 6 ? 1 : 2

  const [formData, setFormData] = useState<StudentData>({
    email: '',
    password: '',
    confirmPassword: '',
    name: '',
    phone: '',
    document: '',
    course: '',
    semester: '',
    registrationNumber: '',
    birthDate: '',
    address: {
      street: '',
      number: '',
      complement: '',
      neighborhood: '',
      city: '',
      state: '',
      zipcode: ''
    },
    emergencyContact: {
      name: '',
      phone: '',
      relationship: ''
    }
  })

  // Semestres disponíveis baseados no curso selecionado
  const [availableSemesters, setAvailableSemesters] = useState<string[]>([])
  const [courseInfo, setCourseInfo] = useState<{duration: number, type: string} | null>(null)

  // Atualizar semestres disponíveis quando o curso mudar
  useEffect(() => {
    if (formData.course) {
      const semesters = getSemestersForCourse(formData.course)
      setAvailableSemesters(semesters)

      const info = getCourseInfo(formData.course)
      setCourseInfo(info)

      // Resetar semestre se não estiver na nova lista
      if (formData.semester && !semesters.includes(formData.semester)) {
        setFormData(prev => ({ ...prev, semester: '' }))
      }
    } else {
      setAvailableSemesters([])
      setCourseInfo(null)
    }
  }, [formData.course])

  const courses = [
    'Ciências Contábeis',
    'Administração',
    'Direito',
    'Economia',
    'Gestão Financeira',
    'Gestão de Recursos Humanos',
    'Marketing',
    'Logística',
    'Gestão Pública',
    'Comércio Exterior',
    'Processos Gerenciais',
    'Análise e Desenvolvimento de Sistemas',
    'Gestão da Tecnologia da Informação',
    'Secretariado Executivo',
    'Turismo',
    'Hotelaria',
    'Gastronomia',
    'Design Gráfico',
    'Publicidade e Propaganda',
    'Jornalismo',
    'Relações Públicas',
    'Psicologia',
    'Serviço Social',
    'Pedagogia',
    'Letras',
    'História',
    'Geografia',
    'Matemática',
    'Física',
    'Química',
    'Biologia',
    'Enfermagem',
    'Fisioterapia',
    'Nutrição',
    'Farmácia',
    'Medicina Veterinária',
    'Engenharia Civil',
    'Engenharia Elétrica',
    'Engenharia Mecânica',
    'Engenharia de Produção',
    'Arquitetura e Urbanismo',
    'Outro'
  ]

  const states = [
    'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA',
    'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI', 'RJ', 'RN',
    'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO'
  ]

  const relationships = [
    'Pai', 'Mãe', 'Irmão(ã)', 'Cônjuge', 'Filho(a)', 'Avô/Avó', 'Tio(a)', 'Primo(a)', 'Amigo(a)', 'Outro'
  ]

  const handleInputChange = (field: string, value: string) => {
    if (field.includes('.')) {
      const [parent, child] = field.split('.')
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...(prev[parent as keyof StudentData] as object),
          [child]: value
        }
      }))
    } else {
      setFormData(prev => ({
        ...prev,
        [field]: value
      }))
    }
  }

  const formatCPF = (value: string) => {
    const digits = value.replace(/\D/g, '')
    return digits.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4')
  }

  const formatPhone = (value: string) => {
    const digits = value.replace(/\D/g, '')
    if (digits.length <= 10) {
      return digits.replace(/(\d{2})(\d{4})(\d{4})/, '($1) $2-$3')
    }
    return digits.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3')
  }

  const formatZipCode = (value: string) => {
    const digits = value.replace(/\D/g, '')
    return digits.replace(/(\d{5})(\d{3})/, '$1-$2')
  }

  const fetchAddressByCep = async (cep: string) => {
    const cleanCep = cep.replace(/\D/g, '')

    // Only fetch if CEP has 8 digits
    if (cleanCep.length !== 8) {
      return
    }

    setLoadingCep(true)
    setCepError('')

    try {
      const response = await fetch(`/api/cep?cep=${cep}`)
      const data = await response.json()

      if (response.ok) {
        // Auto-fill address fields
        setFormData(prev => ({
          ...prev,
          address: {
            ...prev.address,
            zipcode: data.zipcode,
            street: data.street,
            complement: data.complement,
            neighborhood: data.neighborhood,
            city: data.city,
            state: data.state,
          }
        }))
      } else {
        setCepError(data.error || 'Erro ao buscar CEP')
      }
    } catch (error) {
      console.error('Error fetching CEP:', error)
      setCepError('Erro ao buscar CEP. Verifique sua conexão.')
    } finally {
      setLoadingCep(false)
    }
  }

  const handleCepChange = (value: string) => {
    const formatted = formatZipCode(value)
    handleInputChange('address.zipcode', formatted)

    // Clear previous errors
    setCepError('')

    // Auto-fetch when CEP is complete
    const cleanCep = formatted.replace(/\D/g, '')
    if (cleanCep.length === 8) {
      fetchAddressByCep(formatted)
    }
  }

  const validateStep1 = () => {
    if (!formData.email || !formData.password || !formData.confirmPassword || !formData.name) {
      setError('Preencha todos os campos obrigatórios')
      return false
    }
    if (formData.password !== formData.confirmPassword) {
      setError('As senhas não coincidem')
      return false
    }
    if (formData.password.length < 6) {
      setError('A senha deve ter pelo menos 6 caracteres')
      return false
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(formData.email)) {
      setError('Digite um email válido')
      return false
    }
    if (formData.document.replace(/\D/g, '').length !== 11) {
      setError('CPF deve ter 11 dígitos')
      return false
    }
    return true
  }

  const validateStep2 = () => {
    if (!formData.course || !formData.semester || !formData.registrationNumber) {
      setError('Preencha todos os campos obrigatórios')
      return false
    }
    return true
  }

  const validateStep3 = () => {
    const { street, number, neighborhood, city, state, zipcode } = formData.address
    if (!street || !number || !neighborhood || !city || !state || !zipcode) {
      setError('Preencha todos os campos de endereço obrigatórios')
      return false
    }
    if (zipcode.replace(/\D/g, '').length !== 8) {
      setError('CEP deve ter 8 dígitos')
      return false
    }
    return true
  }

  const validateStep4 = () => {
    const { name, phone, relationship } = formData.emergencyContact
    if (!name || !phone || !relationship) {
      setError('Preencha todos os campos de contato de emergência')
      return false
    }
    return true
  }

  const nextStep = () => {
    setError('')
    let isValid = false

    switch (step) {
      case 1:
        isValid = validateStep1()
        break
      case 2:
        isValid = validateStep2()
        break
      case 3:
        isValid = validateStep3()
        break
      case 4:
        isValid = validateStep4()
        break
      default:
        isValid = true
    }

    if (isValid) {
      if (step === 4) {
        handleSubmit()
      } else {
        setStep(step + 1)
      }
    }
  }

  const prevStep = () => {
    setError('')
    setStep(step - 1)
  }

  const handleSubmit = async () => {
    setLoading(true)
    setError('')

    const __h = await ensureHuman(); if (!__h.ok) { setError(__h.reason || 'Verificação anti-robô falhou.'); setLoading(false); return; }
    try {
      // Adicionar ano e semestre de cadastro
      const registrationData = {
        ...formData,
        registrationYear: currentYear,
        registrationSemester: currentSemester
      }

      const response = await fetch('/api/students/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(registrationData),
      })

      const data = await response.json()

      if (response.ok) {
        setSuccess(true)
        setTimeout(() => {
          router.push('/student-login-simple')
        }, 2000)
      } else {
        setError(data.message || 'Erro ao criar conta')
      }
    } catch (error) {
      console.error('Erro durante cadastro de estudante:', error)
      setError('Erro de conexão. Tente novamente.')
    } finally {
      setLoading(false)
    }
  }

  const STEPS = [
    { n: 1, title: 'Dados pessoais', hint: 'Nome, e-mail e senha de acesso', icon: User },
    { n: 2, title: 'Dados acadêmicos', hint: 'Curso, semestre e matrícula', icon: GraduationCap },
    { n: 3, title: 'Endereço', hint: 'Preenchido a partir do CEP', icon: MapPin },
    { n: 4, title: 'Contato de emergência', hint: 'Quem avisar se precisar', icon: PhoneCall }
  ] as const
  const progress = ((step - 1) / (STEPS.length - 1)) * 100

  const goToStep = (n: number) => {
    // só volta para passos já preenchidos; para avançar, valida no "Próximo"
    if (n < step) { setError(''); setStep(n) }
  }

  const EyeToggle = ({ shown, onToggle, label }: { shown: boolean; onToggle: () => void; label: string }) => (
    <button
      type="button"
      onClick={onToggle}
      aria-label={shown ? `Ocultar ${label}` : `Mostrar ${label}`}
      className="absolute right-1 top-1/2 -translate-y-1/2 grid h-9 w-9 place-items-center rounded-md text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      {shown ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
    </button>
  )

  if (success) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <MainNavigation />
        <main className="mx-auto grid min-h-[70vh] max-w-lg place-items-center px-4 py-16">
          <div className="w-full rounded-2xl border bg-card p-8 text-center shadow-sm">
            <div className="mx-auto mb-5 grid h-14 w-14 place-items-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
              <CheckCircle className="h-7 w-7" />
            </div>
            <h1 className="text-2xl font-semibold tracking-tight">Conta criada</h1>
            <p className="mt-2 text-muted-foreground">
              Seu cadastro no NAF foi concluído. Vamos te levar para o login em instantes.
            </p>
            <Button className="mt-6 w-full sm:w-auto" onClick={() => router.push('/student-login-simple')}>
              Ir para o login <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </main>
      </div>
    )
  }

  const current = STEPS[step - 1]

  return (
    <div className="min-h-screen bg-background text-foreground">
      <MainNavigation />

      <main className="mx-auto w-full max-w-6xl px-4 pb-16 pt-8 sm:px-6 lg:pt-12">
        <div className="grid gap-8 lg:grid-cols-[320px_minmax(0,1fr)] lg:gap-12">
          {/* coluna lateral: contexto + stepper vertical (desktop) */}
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <p className="text-sm font-medium text-emerald-700 dark:text-emerald-400">Portal do Estudante</p>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight sm:text-4xl">Cadastro no NAF</h1>
            <p className="mt-3 text-muted-foreground">
              Estudantes da Estácio Florianópolis fazem o cadastro para atender a comunidade no Núcleo de Apoio Contábil e Fiscal.
            </p>

            <ol className="mt-8 hidden space-y-1 lg:block" aria-label="Etapas do cadastro">
              {STEPS.map((s) => {
                const done = s.n < step
                const active = s.n === step
                return (
                  <li key={s.n}>
                    <button
                      type="button"
                      onClick={() => goToStep(s.n)}
                      disabled={s.n > step}
                      aria-current={active ? 'step' : undefined}
                      className={`group flex w-full items-start gap-3 rounded-xl px-3 py-3 text-left transition-colors ${active ? 'bg-muted' : done ? 'hover:bg-muted/60' : 'cursor-default'}`}
                    >
                      <span className={`mt-0.5 grid h-8 w-8 flex-none place-items-center rounded-full border text-sm font-semibold transition-colors ${done ? 'border-emerald-600 bg-emerald-600 text-white' : active ? 'border-foreground bg-foreground text-background' : 'border-border text-muted-foreground'}`}>
                        {done ? <Check className="h-4 w-4" /> : s.n}
                      </span>
                      <span>
                        <span className={`block font-medium ${s.n > step ? 'text-muted-foreground' : ''}`}>{s.title}</span>
                        <span className="block text-sm text-muted-foreground">{s.hint}</span>
                      </span>
                    </button>
                  </li>
                )
              })}
            </ol>

            <div className="mt-8 hidden rounded-xl border p-4 text-sm text-muted-foreground lg:flex lg:gap-3">
              <ShieldCheck className="h-5 w-5 flex-none text-emerald-600" />
              <p>Seus dados ficam protegidos e são usados só para a gestão dos atendimentos do NAF (LGPD).</p>
            </div>
          </aside>

          {/* formulário */}
          <section className="min-w-0">
            {/* progresso compacto (celular e tablet) */}
            <div className="mb-5 lg:hidden">
              <div className="flex items-baseline justify-between text-sm">
                <span className="font-medium">{current.title}</span>
                <span className="text-muted-foreground">Etapa {step} de {STEPS.length}</span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuemin={1} aria-valuemax={4} aria-valuenow={step}>
                <div className="h-full rounded-full bg-emerald-600 transition-[width] duration-500" style={{ width: `${Math.max(progress, 6)}%` }} />
              </div>
            </div>

            <form
              noValidate
              onSubmit={(e) => { e.preventDefault(); nextStep() }}
              className="rounded-2xl border bg-card p-5 shadow-sm sm:p-8"
            >
              <header className="mb-6 flex items-start gap-4">
                <span className="hidden h-11 w-11 flex-none place-items-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300 sm:grid">
                  <current.icon className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="text-xl font-semibold tracking-tight">{current.title}</h2>
                  <p className="text-sm text-muted-foreground">{current.hint}. Campos com * são obrigatórios.</p>
                </div>
              </header>

              {error && (
                <Alert variant="destructive" className="mb-6" role="alert">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              {step === 1 && (
                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="space-y-2 sm:col-span-2">
                    <Label htmlFor="name">Nome completo *</Label>
                    <Input id="name" autoComplete="name" value={formData.name} onChange={(e) => handleInputChange('name', e.target.value)} placeholder="Como está no documento" />
                  </div>
                  <div className="space-y-2 sm:col-span-2">
                    <Label htmlFor="email">E-mail *</Label>
                    <Input id="email" type="email" inputMode="email" autoComplete="email" value={formData.email} onChange={(e) => handleInputChange('email', e.target.value)} placeholder="seu.email@estudante.edu.br" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="password">Senha *</Label>
                    <div className="relative">
                      <Input id="password" className="pr-11" autoComplete="new-password" type={showPassword ? 'text' : 'password'} value={formData.password} onChange={(e) => handleInputChange('password', e.target.value)} placeholder="Mínimo 6 caracteres" />
                      <EyeToggle shown={showPassword} onToggle={() => setShowPassword(!showPassword)} label="senha" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="confirmPassword">Confirmar senha *</Label>
                    <div className="relative">
                      <Input id="confirmPassword" className="pr-11" autoComplete="new-password" type={showConfirmPassword ? 'text' : 'password'} value={formData.confirmPassword} onChange={(e) => handleInputChange('confirmPassword', e.target.value)} placeholder="Repita a senha" />
                      <EyeToggle shown={showConfirmPassword} onToggle={() => setShowConfirmPassword(!showConfirmPassword)} label="confirmação de senha" />
                    </div>
                    {formData.confirmPassword && formData.password !== formData.confirmPassword && (
                      <p className="text-xs text-destructive">As senhas ainda não são iguais.</p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="document">CPF *</Label>
                    <Input id="document" inputMode="numeric" value={formData.document} onChange={(e) => handleInputChange('document', formatCPF(e.target.value))} placeholder="000.000.000-00" maxLength={14} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="birthDate">Data de nascimento</Label>
                    <Input id="birthDate" type="date" autoComplete="bday" value={formData.birthDate} onChange={(e) => handleInputChange('birthDate', e.target.value)} />
                  </div>
                  <div className="space-y-2 sm:col-span-2">
                    <Label htmlFor="phone">Telefone</Label>
                    <Input id="phone" type="tel" inputMode="tel" autoComplete="tel" value={formData.phone} onChange={(e) => handleInputChange('phone', formatPhone(e.target.value))} placeholder="(48) 99999-9999" maxLength={15} />
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="space-y-2 sm:col-span-2">
                    <Label htmlFor="course">Curso *</Label>
                    <Select value={formData.course} onValueChange={(value) => handleInputChange('course', value)}>
                      <SelectTrigger id="course"><SelectValue placeholder="Selecione seu curso" /></SelectTrigger>
                      <SelectContent>
                        {courses.map((course) => (<SelectItem key={course} value={course}>{course}</SelectItem>))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="semester">Semestre atual *</Label>
                    <Select value={formData.semester} onValueChange={(value) => handleInputChange('semester', value)} disabled={!formData.course}>
                      <SelectTrigger id="semester"><SelectValue placeholder={formData.course ? 'Selecione o semestre' : 'Escolha o curso antes'} /></SelectTrigger>
                      <SelectContent>
                        {availableSemesters.map((semester) => (<SelectItem key={semester} value={semester}>{semester}</SelectItem>))}
                      </SelectContent>
                    </Select>
                    {courseInfo && (
                      <p className="text-xs text-muted-foreground">{courseInfo.type} · {courseInfo.duration} semestres ({courseInfo.duration / 2} anos)</p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="registrationNumber">Matrícula *</Label>
                    <Input id="registrationNumber" inputMode="numeric" value={formData.registrationNumber} onChange={(e) => handleInputChange('registrationNumber', e.target.value)} placeholder="Ex.: 202401234567" />
                  </div>
                  <p className="flex items-center gap-2 text-sm text-muted-foreground sm:col-span-2">
                    <CalendarDays className="h-4 w-4" /> Cadastro no {currentSemester}º semestre de {currentYear}.
                  </p>
                </div>
              )}

              {step === 3 && (
                <div className="grid gap-5 sm:grid-cols-6">
                  <div className="space-y-2 sm:col-span-2">
                    <Label htmlFor="zipcode">CEP *</Label>
                    <div className="relative">
                      <Input id="zipcode" inputMode="numeric" autoComplete="postal-code" value={formData.address.zipcode} onChange={(e) => handleCepChange(e.target.value)} placeholder="00000-000" maxLength={9} disabled={loadingCep} />
                      {loadingCep && <Loader2 className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-muted-foreground" />}
                    </div>
                    {cepError ? (
                      <p className="text-xs text-destructive">{cepError}</p>
                    ) : formData.address.zipcode.replace(/\D/g, '').length === 8 && !loadingCep ? (
                      <p className="flex items-center gap-1 text-xs text-emerald-700 dark:text-emerald-400"><Check className="h-3.5 w-3.5" /> Endereço encontrado</p>
                    ) : null}
                  </div>
                  <div className="space-y-2 sm:col-span-4">
                    <Label htmlFor="street">Logradouro *</Label>
                    <Input id="street" autoComplete="address-line1" value={formData.address.street} onChange={(e) => handleInputChange('address.street', e.target.value)} placeholder="Rua, avenida…" />
                  </div>
                  <div className="space-y-2 sm:col-span-2">
                    <Label htmlFor="number">Número *</Label>
                    <Input id="number" value={formData.address.number} onChange={(e) => handleInputChange('address.number', e.target.value)} placeholder="123" />
                  </div>
                  <div className="space-y-2 sm:col-span-4">
                    <Label htmlFor="complement">Complemento</Label>
                    <Input id="complement" autoComplete="address-line2" value={formData.address.complement} onChange={(e) => handleInputChange('address.complement', e.target.value)} placeholder="Apto, bloco…" />
                  </div>
                  <div className="space-y-2 sm:col-span-2">
                    <Label htmlFor="neighborhood">Bairro *</Label>
                    <Input id="neighborhood" value={formData.address.neighborhood} onChange={(e) => handleInputChange('address.neighborhood', e.target.value)} />
                  </div>
                  <div className="space-y-2 sm:col-span-3">
                    <Label htmlFor="city">Cidade *</Label>
                    <Input id="city" autoComplete="address-level2" value={formData.address.city} onChange={(e) => handleInputChange('address.city', e.target.value)} />
                  </div>
                  <div className="space-y-2 sm:col-span-1">
                    <Label htmlFor="state">UF *</Label>
                    <Select value={formData.address.state} onValueChange={(value) => handleInputChange('address.state', value)}>
                      <SelectTrigger id="state"><SelectValue placeholder="UF" /></SelectTrigger>
                      <SelectContent>
                        {states.map((state) => (<SelectItem key={state} value={state}>{state}</SelectItem>))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              )}

              {step === 4 && (
                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="space-y-2 sm:col-span-2">
                    <Label htmlFor="emergencyName">Nome completo *</Label>
                    <Input id="emergencyName" value={formData.emergencyContact.name} onChange={(e) => handleInputChange('emergencyContact.name', e.target.value)} placeholder="Nome do contato" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="emergencyPhone">Telefone *</Label>
                    <Input id="emergencyPhone" type="tel" inputMode="tel" value={formData.emergencyContact.phone} onChange={(e) => handleInputChange('emergencyContact.phone', formatPhone(e.target.value))} placeholder="(48) 99999-9999" maxLength={15} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="relationship">Parentesco *</Label>
                    <Select value={formData.emergencyContact.relationship} onValueChange={(value) => handleInputChange('emergencyContact.relationship', value)}>
                      <SelectTrigger id="relationship"><SelectValue placeholder="Selecione" /></SelectTrigger>
                      <SelectContent>
                        {relationships.map((relationship) => (<SelectItem key={relationship} value={relationship}>{relationship}</SelectItem>))}
                      </SelectContent>
                    </Select>
                  </div>
                  {TURNSTILE_SITE_KEY && (
                    <div className="sm:col-span-2">
                      <div className="cf-turnstile" data-sitekey={TURNSTILE_SITE_KEY} data-theme="auto" data-language="pt-br" data-size="flexible" />
                    </div>
                  )}
                </div>
              )}

              <div className="mt-8 flex flex-col-reverse gap-3 border-t pt-6 sm:flex-row sm:items-center sm:justify-between">
                <Button type="button" variant="ghost" onClick={prevStep} disabled={step === 1 || loading} className="sm:w-auto">
                  <ArrowLeft className="mr-2 h-4 w-4" /> Voltar
                </Button>
                <Button type="submit" disabled={loading} className="bg-emerald-600 text-white hover:bg-emerald-700 sm:min-w-40">
                  {loading ? (<><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Criando conta…</>)
                    : step === 4 ? (<>Criar conta <Check className="ml-2 h-4 w-4" /></>)
                    : (<>Próximo <ArrowRight className="ml-2 h-4 w-4" /></>)}
                </Button>
              </div>
            </form>

            <p className="mt-6 text-center text-sm text-muted-foreground">
              Já tem conta?{' '}
              <Link href="/student-login-simple" className="font-medium text-foreground underline-offset-4 hover:underline">Entrar no portal</Link>
            </p>
          </section>
        </div>
      </main>
    </div>
  )
}
