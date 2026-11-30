export function buildTree(violations) {
  const tree = {}
  for (const v of violations) {
    tree[v.shape] ??= {}
    tree[v.shape][v.focusNode] ??= []
    tree[v.shape][v.focusNode].push(v)
  }
  return tree
}