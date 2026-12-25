import { createElement } from 'react'
import type { ComponentType, ReactElement, ReactNode } from 'react'
import { isRenderableTag, isSupportedVersion, isVoidTag, nodeAttributes } from '@pobo/core'
import type { PoboContent as PoboContentData, PoboNode } from '@pobo/core'

export type PoboNodeComponents = Partial<Record<string, ComponentType<{ node: PoboNode }>>>

export interface PoboContentProps {
  content: PoboContentData
  /** Replaces a node by tag, e.g. `{ img: NextImage }`. The component gets the node as `node`. */
  components?: PoboNodeComponents
  /** Widget styles in generic.css expect this wrapper id. */
  rootId?: string
}

// React wants `className`, the tree carries plain HTML attribute names.
const toReactProps = (attributes: Record<string, string>, key: number): Record<string, unknown> => {
  const { class: className, ...rest } = attributes

  return className === undefined ? { ...rest, key } : { ...rest, className, key }
}

export const PoboContent = ({ content, components = {}, rootId = 'pobo-all-content' }: PoboContentProps): ReactElement => {
  const renderNodes = (nodes: PoboNode[]): ReactNode[] =>
    nodes.filter((node) => components[node.tag] !== undefined || isRenderableTag(node.tag)).map(renderNode)

  const renderNode = (node: PoboNode, key: number): ReactNode => {
    const Override = components[node.tag]

    if (Override) {
      return <Override key={key} node={node} />
    }

    if (!isRenderableTag(node.tag)) {
      return null
    }

    const props: Record<string, unknown> = toReactProps(nodeAttributes(node), key)

    if (isVoidTag(node.tag)) {
      return createElement(node.tag, props)
    }

    if (node.html !== undefined) {
      return createElement(node.tag, { ...props, dangerouslySetInnerHTML: { __html: node.html } })
    }

    if (node.children?.length) {
      return createElement(node.tag, props, renderNodes(node.children))
    }

    return createElement(node.tag, props, node.text ?? '')
  }

  if (!isSupportedVersion(content.version)) {
    console.warn('[pobo] Unsupported content version ' + String(content.version) + ', rendering it anyway')
  }

  return (
    <div id={rootId} lang={content.lang}>
      {renderNodes(content.widgets.flatMap((widget) => widget.nodes))}
    </div>
  )
}
