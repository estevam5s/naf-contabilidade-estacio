'use client'

import React, { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  Download, Code, Smartphone, Globe, GitBranch, Package,
  Folder, CheckCircle, Clock, FolderTree, FileText, Terminal, 
  Settings, RefreshCw, Archive, GitCommit, Users, Activity, TrendingUp,
  ExternalLink, Copy, Check, BookOpen, Zap, Layers, Shield, Key, 
  Info, HelpCircle, AlertCircle
} from 'lucide-react'

type RepoInfo = { sizeKb: number; pushedAt: string; openIssues: number; stars: number; forks: number; branch: string; visibility: string; contributors: number | null }

const fmtSize = (kb?: number) => (kb == null ? '—' : kb >= 1024 ? `${(kb / 1024).toFixed(1).replace('.', ',')} MB` : `${kb} KB`)
const fmtAgo = (iso?: string) => {
  if (!iso) return '—'
  const min = Math.round((Date.now() - new Date(iso).getTime()) / 60000)
  if (min < 60) return `há ${Math.max(1, min)} min`
  const h = Math.round(min / 60)
  if (h < 24) return `há ${h} h`
  const d = Math.round(h / 24)
  return d < 30 ? `há ${d} dia${d > 1 ? 's' : ''}` : new Date(iso).toLocaleDateString('pt-BR')
}

const REPOSITORIES = [
  {
    id: 'website',
    name: 'Website NAF Estácio',
    description: 'Código fonte completo do site institucional do NAF',
    icon: Globe,
    tech: ['Next.js 14', 'TypeScript', 'Tailwind CSS', 'Supabase', 'Prisma', 'NextAuth.js'],
    downloadUrl: 'https://github.com/estevam5s/naf-contabilidade-estacio/archive/refs/heads/main.zip',
    repoUrl: 'https://github.com/estevam5s/naf-contabilidade-estacio',
    branch: 'main',
    color: 'bg-blue-500',
    structure: [
      { path: 'src/app/', description: 'Rotas e páginas Next.js (App Router)' },
      { path: 'src/components/', description: 'Componentes React reutilizáveis' },
      { path: 'src/lib/', description: 'Utilitários e helpers' },
      { path: 'src/api/', description: 'Endpoints da API' },
      { path: 'prisma/', description: 'Schema e migrations do banco' },
      { path: 'public/', description: 'Arquivos estáticos' },
      { path: 'doc/', description: 'Documentação técnica' }
    ],
    features: [
      'Sistema de Autenticação (NextAuth.js)',
      'Dashboard Administrativo Completo',
      'Sistema de Agendamento de Atendimentos',
      'Geração de Relatórios em PDF',
      'Integração com EmailJS',
      'Backup Automático do Banco de Dados',
      'Sistema de Notificações',
      'Chat em Tempo Real',
      'Gestão de Estudantes e Professores',
      'API RESTful Completa'
    ]
  },
  {
    id: 'app',
    name: 'App NAF (Android)',
    description: 'Código fonte do aplicativo mobile Android',
    icon: Smartphone,
    tech: ['React Native', 'Expo', 'TypeScript', 'AsyncStorage', 'React Navigation'],
    downloadUrl: 'https://github.com/developing-in-React-Native/naf/archive/refs/heads/main.zip',
    repoUrl: 'https://github.com/developing-in-React-Native/naf',
    branch: 'main',
    color: 'bg-green-500',
    structure: [
      { path: 'src/screens/', description: 'Telas do aplicativo' },
      { path: 'src/components/', description: 'Componentes React Native' },
      { path: 'src/navigation/', description: 'Navegação e rotas' },
      { path: 'src/services/', description: 'Serviços e APIs' },
      { path: 'src/utils/', description: 'Utilitários' },
      { path: 'assets/', description: 'Imagens e recursos' }
    ],
    features: [
      'Interface Mobile Responsiva',
      'Agendamento de Atendimentos',
      'Consulta de Serviços Fiscais',
      'Notificações Push',
      'Modo Offline',
      'Autenticação Biométrica',
      'Chat com Assistentes',
      'Histórico de Atendimentos',
      'Download de APK Interno'
    ]
  }
]

export default function SourceCodeManager() {
  const [downloading, setDownloading] = useState<string | null>(null)
  const [selectedRepo, setSelectedRepo] = useState<string>('website')
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null)
  const [downloadProgress, setDownloadProgress] = useState<number>(0)
  // dados ao vivo da API pública do GitHub (sem números inventados)
  const [info, setInfo] = useState<Record<string, RepoInfo | null>>({})
  useEffect(() => {
    REPOSITORIES.forEach(async (r) => {
      const path = r.repoUrl.replace('https://github.com/', '')
      try {
        const [repoRes, contribRes] = await Promise.all([
          fetch(`https://api.github.com/repos/${path}`),
          fetch(`https://api.github.com/repos/${path}/contributors?per_page=100`),
        ])
        if (!repoRes.ok) { setInfo((m) => ({ ...m, [r.id]: null })); return }
        const repo = await repoRes.json()
        const contributors = contribRes.ok ? (await contribRes.json()).length : null
        setInfo((m) => ({
          ...m,
          [r.id]: {
            sizeKb: repo.size,
            pushedAt: repo.pushed_at,
            openIssues: repo.open_issues_count,
            stars: repo.stargazers_count,
            forks: repo.forks_count,
            branch: repo.default_branch,
            visibility: repo.visibility,
            contributors,
          },
        }))
      } catch { setInfo((m) => ({ ...m, [r.id]: null })) }
    })
  }, [])
  const web = info.website

  const handleDownload = async (repoId: string, repoName: string, downloadUrl: string) => {
    setDownloading(repoId)
    setDownloadProgress(0)
    
    try {
      const interval = setInterval(() => {
        setDownloadProgress(prev => {
          if (prev >= 100) {
            clearInterval(interval)
            return 100
          }
          return prev + 10
        })
      }, 200)

      await new Promise(resolve => setTimeout(resolve, 2500))

      const link = document.createElement('a')
      link.href = downloadUrl
      link.download = `${repoName.toLowerCase().replace(/\s/g, '-')}.zip`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)

      alert(`✅ Download do ${repoName} iniciado com sucesso!\\n\\n📦 O arquivo ZIP será salvo na sua pasta de Downloads.`)
    } catch (error) {
      alert('❌ Erro ao baixar código fonte. Tente novamente.')
    } finally {
      setDownloading(null)
      setDownloadProgress(0)
    }
  }

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text)
    setCopiedUrl(id)
    setTimeout(() => setCopiedUrl(null), 2000)
  }

  const openInNewTab = (url: string) => {
    window.open(url, '_blank', 'noopener,noreferrer')
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Estrelas</p>
                <p className="text-2xl font-bold text-blue-600">{web ? web.stars : '—'}</p>
              </div>
              <Download className="h-8 w-8 text-blue-500 opacity-50" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Último envio</p>
                <p className="text-2xl font-bold text-green-600">{fmtAgo(web?.pushedAt)}</p>
              </div>
              <Clock className="h-8 w-8 text-green-500 opacity-50" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Contribuidores</p>
                <p className="text-2xl font-bold text-purple-600">{web?.contributors ?? '—'}</p>
              </div>
              <Users className="h-8 w-8 text-purple-500 opacity-50" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Issues abertas</p>
                <p className="text-2xl font-bold text-orange-600">{web ? web.openIssues : '—'}</p>
              </div>
              <AlertCircle className="h-8 w-8 text-orange-500 opacity-50" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Alert className="border-blue-200 bg-blue-50">
        <Shield className="h-4 w-4 text-blue-600" />
        <AlertDescription className="text-blue-800">
          <strong>Acesso Autorizado:</strong> Como coordenador, você tem permissão para baixar o código fonte completo dos repositórios do NAF. Os arquivos serão baixados em formato ZIP.
        </AlertDescription>
      </Alert>

      <Card>
        <CardHeader>
          <CardTitle className="text-2xl flex items-center gap-2">
            <Code className="h-6 w-6" />
            Gerenciador de Código Fonte
          </CardTitle>
          <CardDescription className="mt-2">
            Visualize, gerencie e baixe o código fonte dos projetos do NAF
          </CardDescription>
        </CardHeader>
      </Card>

      <Tabs value={selectedRepo} onValueChange={setSelectedRepo} className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          {REPOSITORIES.map(repo => {
            const Icon = repo.icon
            return (
              <TabsTrigger key={repo.id} value={repo.id} className="flex items-center gap-2">
                <Icon className="h-4 w-4" />
                {repo.name}
              </TabsTrigger>
            )
          })}
        </TabsList>

        {REPOSITORIES.map(repo => {
          const Icon = repo.icon
          const isDownloading = downloading === repo.id

          return (
            <TabsContent key={repo.id} value={repo.id} className="space-y-6">
              <Card className="relative overflow-hidden border-2">
                <div className={`absolute top-0 left-0 w-full h-2 ${repo.color}`} />
                
                <CardHeader className="pb-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-4">
                      <div className={`p-4 rounded-xl ${repo.color} bg-opacity-10`}>
                        <Icon className={`h-8 w-8 ${repo.color.replace('bg-', 'text-')}`} />
                      </div>
                      <div>
                        <CardTitle className="text-2xl">{repo.name}</CardTitle>
                        <CardDescription className="mt-2 text-base">{repo.description}</CardDescription>
                        <div className="flex items-center gap-4 mt-3">
                          <Badge variant="outline" className="flex items-center gap-1">
                            <GitBranch className="h-3 w-3" />
                            {info[repo.id]?.branch || repo.branch}
                          </Badge>
                          <Badge variant="outline" className="flex items-center gap-1">
                            <Package className="h-3 w-3" />
                            {info[repo.id]?.visibility === 'private' ? 'Privado' : 'Público'}
                          </Badge>
                          <Badge variant="outline" className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {fmtAgo(info[repo.id]?.pushedAt)}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="space-y-6">
                  <div>
                    <h4 className="text-sm font-semibold mb-3 text-gray-700 flex items-center gap-2">
                      <Layers className="h-4 w-4" />
                      Stack de Tecnologias
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {repo.tech.map(tech => (
                        <Badge key={tech} variant="secondary" className="text-sm py-1 px-3">
                          {tech}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  {info[repo.id] === null ? (
                    <p className="rounded-lg bg-gray-50 p-4 text-sm text-gray-500">
                      Não foi possível ler os dados deste repositório no GitHub (privado, renomeado ou limite da API).
                    </p>
                  ) : (
                    <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                      {[
                        ['Tamanho', fmtSize(info[repo.id]?.sizeKb)],
                        ['Contribuidores', info[repo.id]?.contributors ?? '—'],
                        ['Issues abertas', info[repo.id]?.openIssues ?? '—'],
                        ['Forks', info[repo.id]?.forks ?? '—'],
                      ].map(([label, value]) => (
                        <div key={String(label)} className="bg-gray-50 p-4 rounded-lg">
                          <p className="text-xs text-gray-500 mb-1">{label}</p>
                          <p className="text-lg font-bold text-gray-900">{value}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="space-y-2">
                    <h4 className="text-sm font-semibold mb-3 text-gray-700 flex items-center gap-2">
                      <ExternalLink className="h-4 w-4" />
                      Links do Repositório
                    </h4>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1"
                        onClick={() => openInNewTab(repo.repoUrl)}
                      >
                        <GitBranch className="h-4 w-4 mr-2" />
                        Ver no GitHub
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => copyToClipboard(repo.repoUrl, `repo-${repo.id}`)}
                      >
                        {copiedUrl === `repo-${repo.id}` ? (
                          <Check className="h-4 w-4 text-green-500" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <Button 
                      className="w-full h-14 text-lg" 
                      onClick={() => handleDownload(repo.id, repo.name, repo.downloadUrl)}
                      disabled={isDownloading}
                    >
                      {isDownloading ? (
                        <>
                          <RefreshCw className="h-5 w-5 mr-2 animate-spin" />
                          Preparando Download... {downloadProgress}%
                        </>
                      ) : (
                        <>
                          <Download className="h-5 w-5 mr-2" />
                          Baixar Código Fonte Completo
                        </>
                      )}
                    </Button>

                    {isDownloading && (
                      <div className="w-full bg-gray-200 rounded-full h-2.5">
                        <div 
                          className={`h-2.5 rounded-full ${repo.color} transition-all duration-300`}
                          style={{ width: `${downloadProgress}%` }}
                        />
                      </div>
                    )}

                    <p className="text-xs text-center text-gray-500">
                      O arquivo será baixado em formato ZIP ({fmtSize(info[repo.id]?.sizeKb)})
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FolderTree className="h-5 w-5" />
                    Estrutura do Projeto
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {repo.structure?.map((item, idx) => (
                      <div 
                        key={idx}
                        className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <Folder className="h-5 w-5 text-yellow-500" />
                          <div>
                            <p className="font-mono text-sm font-semibold text-gray-900">{item.path}</p>
                            <p className="text-xs text-gray-500">{item.description}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Zap className="h-5 w-5" />
                    Funcionalidades Implementadas
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-2">
                    {repo.features?.map((feature, idx) => (
                      <div 
                        key={idx}
                        className="flex items-center gap-3 p-3 bg-green-50 rounded-lg border border-green-200"
                      >
                        <CheckCircle className="h-5 w-5 text-green-600 flex-shrink-0" />
                        <p className="text-sm text-gray-900">{feature}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          )
        })}
      </Tabs>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5" />
            Ações Rápidas
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 md:grid-cols-3">
            <Button 
              variant="outline" 
              className="h-20 flex-col gap-2"
              onClick={() => {
                const repo = REPOSITORIES.find(r => r.id === 'website')
                if (repo) handleDownload(repo.id, repo.name, repo.downloadUrl)
              }}
            >
              <Globe className="h-6 w-6 text-blue-500" />
              <span className="text-sm">Download Website</span>
            </Button>
            
            <Button 
              variant="outline" 
              className="h-20 flex-col gap-2"
              onClick={() => {
                const repo = REPOSITORIES.find(r => r.id === 'app')
                if (repo) handleDownload(repo.id, repo.name, repo.downloadUrl)
              }}
            >
              <Smartphone className="h-6 w-6 text-green-500" />
              <span className="text-sm">Download App</span>
            </Button>
            
            <Button 
              variant="outline" 
              className="h-20 flex-col gap-2"
              onClick={async () => {
                const website = REPOSITORIES.find(r => r.id === 'website')
                const app = REPOSITORIES.find(r => r.id === 'app')
                
                if (website && app) {
                  if (confirm('Deseja baixar AMBOS os repositórios?\\n\\nIsso pode levar alguns minutos e ocupar cerca de 245 MB de espaço.')) {
                    await handleDownload(website.id, website.name, website.downloadUrl)
                    setTimeout(async () => {
                      await handleDownload(app.id, app.name, app.downloadUrl)
                    }, 1000)
                  }
                }
              }}
            >
              <Archive className="h-6 w-6 text-purple-500" />
              <span className="text-sm">Download Completo</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      <Alert>
        <Shield className="h-4 w-4" />
        <AlertDescription>
          <strong>⚠️ Importante:</strong> O código fonte é de propriedade da Estácio e destinado apenas para fins educacionais e de desenvolvimento interno do NAF. Não distribua ou publique o código sem autorização expressa.
        </AlertDescription>
      </Alert>
    </div>
  )
}
