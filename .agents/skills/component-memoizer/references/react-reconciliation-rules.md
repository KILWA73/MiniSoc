# React Reconciliation Rules & Memoization Guidelines

## 1. When does a React component re-render?
- When its parent re-renders.
- When its internal `state` changes.
- When its consumed `context` changes.
- (Hooks change state implicitly)

## 2. Using React.memo
Wrap a component in `React.memo` to skip re-rendering when props haven't changed:
```tsx
const HeavyComponent = React.memo(({ data, onClick }) => {
  return <div>{/* Complex UI */}</div>;
});
```
**Danger:** If `data` is an inline object or `onClick` is an inline function, `React.memo` will fail (prop shallow comparison returns false). 

## 3. Maintaining Referential Equality
To keep `React.memo` working:
- **useCallback:** for functions passed as props.
  ```tsx
  const handleClick = useCallback(() => console.log(id), [id]);
  ```
- **useMemo:** for objects, arrays, or heavy calculations passed as props.
  ```tsx
  const config = useMemo(() => ({ theme: 'dark' }), []);
  ```

## 4. Don't Prematurely Optimize
- Memoization has a cost (memory and execution time to check dependencies).
- Only apply it to large lists, complex charts, or deeply nested components that drop frame rates.
