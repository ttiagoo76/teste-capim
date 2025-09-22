# Components Documentation

## Common Components

### LoadingSpinner
Reusable loading spinner component with customizable size and message.

**Props:**
- `size` (string): Size of the spinner ('sm', 'md', 'lg')
- `message` (string): Loading message to display
- `className` (string): Additional CSS classes

**Usage:**
```jsx
<LoadingSpinner size="md" message="Carregando dados..." />
```

### ErrorBoundary
Error boundary component for displaying error states with retry functionality.

**Props:**
- `error` (string): Error message to display
- `message` (string): Custom error message prefix
- `onRetry` (function): Retry callback function
- `className` (string): Additional CSS classes

**Usage:**
```jsx
<ErrorBoundary 
  error={error} 
  message="Erro ao carregar dados" 
  onRetry={handleRetry}
/>
```

### StatusBadge
Badge component for displaying status information with consistent styling.

**Props:**
- `status` (string): Status value
- `type` (string): Status type ('trial', 'subscription')
- `className` (string): Additional CSS classes

**Usage:**
```jsx
<StatusBadge status="active" type="trial" />
```

### PageHeader
Standardized page header component with title, subtitle, and optional actions.

**Props:**
- `title` (string): Page title
- `subtitle` (string): Page subtitle
- `actions` (ReactNode): Optional action buttons
- `className` (string): Additional CSS classes

**Usage:**
```jsx
<PageHeader
  title="Dashboard"
  subtitle="Visão geral dos dados"
  actions={<button>Exportar</button>}
/>
```

## Business Components

### MetricCard
Card component for displaying key metrics with optional change indicators.

**Props:**
- `title` (string): Metric title
- `value` (string|number): Metric value
- `change` (string): Change indicator
- `changeType` (string): Change type ('positive', 'negative')
- `icon` (Component): Optional icon component
- `subtitle` (string): Optional subtitle

**Usage:**
```jsx
<MetricCard
  title="Total de Clínicas"
  value="1,234"
  subtitle="Ativas"
  icon={Users}
/>
```

## Design System

All components follow the established design system with:
- Consistent spacing using Tailwind CSS
- Color palette defined in `tailwind.config.js`
- Responsive design patterns
- Accessibility considerations
- Focus states and transitions
