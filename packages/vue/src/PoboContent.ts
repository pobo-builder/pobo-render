import { defineComponent, h } from 'vue'
import type { Component, PropType, VNode } from 'vue'
import { isRenderableTag, isSupportedVersion, isVoidTag, nodeAttributes } from '@pobo/core'
import type { PoboContent as PoboContentData, PoboNode } from '@pobo/core'

export type PoboNodeComponents = Partial<Record<string, Component>>

export const PoboContent = defineComponent({
  name: 'PoboContent',
  props: {
    content: { type: Object as PropType<PoboContentData>, required: true },
    /** Replaces a node by tag, e.g. `{ img: NuxtImg }`. The component gets the node as `node`. */
    components: { type: Object as PropType<PoboNodeComponents>, default: () => ({}) },
    /** Widget styles in generic.css expect this wrapper id. */
    rootId: { type: String, default: 'pobo-all-content' }
  },
  setup(props) {
    const renderNodes = (nodes: PoboNode[]): VNode[] =>
      nodes.map(renderNode).filter((vnode): vnode is VNode => vnode !== null)

    const renderNode = (node: PoboNode): VNode | null => {
      const override: Component | undefined = props.components[node.tag]

      if (override) {
        return h(override, { node })
      }

      if (!isRenderableTag(node.tag)) {
        return null
      }

      const attributes: Record<string, string> = nodeAttributes(node)

      if (isVoidTag(node.tag)) {
        return h(node.tag, attributes)
      }

      if (node.html !== undefined) {
        return h(node.tag, { ...attributes, innerHTML: node.html })
      }

      if (node.children?.length) {
        return h(node.tag, attributes, renderNodes(node.children))
      }

      return h(node.tag, attributes, node.text ?? '')
    }

    return (): VNode => {
      if (!isSupportedVersion(props.content.version)) {
        console.warn('[pobo] Unsupported content version ' + String(props.content.version) + ', rendering it anyway')
      }

      return h(
        'div',
        { id: props.rootId, lang: props.content.lang },
        renderNodes(props.content.widgets.flatMap((widget) => widget.nodes))
      )
    }
  }
})
