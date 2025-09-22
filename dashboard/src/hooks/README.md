# Hooks Documentation

## Custom Hooks

### useApi
Hook for making API calls with loading and error states.

**Parameters:**
- `endpoint` (string): API endpoint to call
- `options` (object): Additional axios options

**Returns:**
- `data` (any): Response data
- `loading` (boolean): Loading state
- `error` (string|null): Error message
- `refetch` (function): Function to refetch data

**Usage:**
```jsx
const { data, loading, error, refetch } = useApi('/api/summary');
```

### useMultipleApi
Hook for making multiple API calls simultaneously.

**Parameters:**
- `endpoints` (array): Array of endpoint objects with key and endpoint properties

**Returns:**
- `data` (object): Object with data keyed by endpoint keys
- `loading` (boolean): Loading state
- `error` (string|null): Error message
- `refetch` (function): Function to refetch all data

**Usage:**
```jsx
const endpoints = [
  { key: 'summary', endpoint: '/api/summary' },
  { key: 'metrics', endpoint: '/api/metrics' }
];
const { data, loading, error, refetch } = useMultipleApi(endpoints);
```

### useLoadingState
Hook for managing loading states with error handling.

**Parameters:**
- `initialState` (boolean): Initial loading state

**Returns:**
- `loading` (boolean): Current loading state
- `error` (string|null): Error message
- `startLoading` (function): Start loading
- `stopLoading` (function): Stop loading
- `setErrorState` (function): Set error state
- `reset` (function): Reset to initial state

**Usage:**
```jsx
const { loading, error, startLoading, stopLoading, setErrorState } = useLoadingState();
```

## Best Practices

1. **Error Handling**: Always handle errors appropriately in your components
2. **Loading States**: Provide visual feedback during API calls
3. **Refetching**: Use refetch functions to allow users to retry failed requests
4. **Dependencies**: Be careful with dependency arrays in useEffect
5. **Cleanup**: Clean up any side effects when components unmount
