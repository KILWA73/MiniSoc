# Utility Types Reference

- `Record<K, T>`: Construct an object type whose property keys are K and whose property values are T.
- `Pick<T, K>`: Construct a type by picking the set of properties K from T.
- `Omit<T, K>`: Construct a type by omitting properties K from T.
- `Exclude<UnionType, ExcludedMembers>`: Remove types from a union.
- `Extract<Type, Union>`: Extract types from a union that are assignable to Union.
