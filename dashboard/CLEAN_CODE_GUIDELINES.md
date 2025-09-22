# Clean Code Guidelines - Dashboard

## Princípios Aplicados

### 1. Single Responsibility Principle (SRP)
- Cada componente tem uma única responsabilidade
- Hooks customizados para lógica específica
- Utilitários separados por funcionalidade

### 2. Don't Repeat Yourself (DRY)
- Componentes reutilizáveis (LoadingSpinner, ErrorBoundary, StatusBadge)
- Hooks customizados para lógica comum
- Constantes centralizadas
- Funções utilitárias para formatação

### 3. Separation of Concerns
- **UI Components**: Apenas apresentação
- **Hooks**: Lógica de estado e efeitos
- **Utils**: Funções puras e formatação
- **Constants**: Configurações e dados estáticos
- **Context**: Gerenciamento de estado global

### 4. Naming Conventions
- **Componentes**: PascalCase (ex: `LoadingSpinner`)
- **Hooks**: camelCase com prefixo `use` (ex: `useApi`)
- **Funções**: camelCase descritivo (ex: `formatDate`)
- **Constantes**: UPPER_SNAKE_CASE (ex: `API_ENDPOINTS`)

### 5. Code Organization
```
src/
├── components/
│   ├── common/          # Componentes reutilizáveis
│   └── README.md        # Documentação dos componentes
├── hooks/               # Hooks customizados
├── utils/               # Funções utilitárias
├── types/               # Definições de tipos
├── config/              # Configurações
└── pages/               # Páginas da aplicação
```

## Melhorias Implementadas

### 1. Eliminação de Duplicação
- **Antes**: Loading states repetidos em cada componente
- **Depois**: Hook `useLoadingState` e componente `LoadingSpinner`

### 2. Tratamento de Erros Consistente
- **Antes**: Error handling inconsistente
- **Depois**: Componente `ErrorBoundary` reutilizável

### 3. Formatação Centralizada
- **Antes**: Formatação inline nos componentes
- **Depois**: Funções utilitárias em `utils/formatters.js`

### 4. Configuração Centralizada
- **Antes**: URLs hardcoded
- **Depois**: Constantes em `utils/constants.js`

### 5. Design System Consistente
- **Antes**: Classes CSS repetidas
- **Depois**: Classes utilitárias em `index.css`

## Padrões de Código

### Componentes
```jsx
// ✅ Bom: Componente simples e focado
const LoadingSpinner = ({ size = 'md', message, className = '' }) => {
  return (
    <div className={`flex items-center justify-center h-full ${className}`}>
      <div className="text-center">
        <div className={`animate-spin rounded-full border-b-2 border-blue-600 mx-auto ${sizeClasses[size]}`}></div>
        {message && <p className="mt-4 text-gray-600">{message}</p>}
      </div>
    </div>
  );
};
```

### Hooks
```jsx
// ✅ Bom: Hook com responsabilidade única
export const useApi = (endpoint, options = {}) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async () => {
    // Lógica de fetch
  }, [endpoint, options]);

  return { data, loading, error, refetch: fetchData };
};
```

### Utilitários
```jsx
// ✅ Bom: Função pura e testável
export const formatDate = (date, locale = 'pt-BR') => {
  if (!date) return '-';
  return new Date(date).toLocaleDateString(locale);
};
```

## Ferramentas de Qualidade

### ESLint
- Configuração personalizada para clean code
- Regras para React e JavaScript
- Integração com Prettier

### Prettier
- Formatação automática de código
- Configuração consistente
- Integração com ESLint

### Scripts NPM
```bash
npm run lint          # Verificar problemas de linting
npm run lint:fix      # Corrigir problemas automaticamente
npm run format        # Formatar código
npm run format:check  # Verificar formatação
```

## Próximos Passos

1. **Testes**: Implementar testes unitários para componentes e hooks
2. **TypeScript**: Migrar para TypeScript para melhor type safety
3. **Performance**: Implementar memoização e lazy loading
4. **Acessibilidade**: Melhorar acessibilidade dos componentes
5. **Documentação**: Expandir documentação com Storybook

## Benefícios Alcançados

- ✅ **Manutenibilidade**: Código mais fácil de manter e modificar
- ✅ **Reutilização**: Componentes e hooks reutilizáveis
- ✅ **Consistência**: Padrões consistentes em todo o projeto
- ✅ **Legibilidade**: Código mais limpo e legível
- ✅ **Testabilidade**: Funções puras e componentes isolados
- ✅ **Escalabilidade**: Estrutura preparada para crescimento
