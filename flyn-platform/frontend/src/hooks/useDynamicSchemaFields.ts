/**
 * useDynamicSchemaFields
 * ----------------------
 * Enriches static nodeSchema fields with runtime data.
 *
 * Currently handles:
 *  - voice_agent → agent_id  : populates options from the AgentStore
 *
 * Import this wherever you render schema fields so select dropdowns
 * receive up-to-date entries (e.g. GenericNodeV2, PropertyPanel).
 */

import { useMemo } from 'react';
import { SchemaField } from '@/config/nodeSchemas';
import { useAgentStore } from './useAgentStore';

/**
 * Given a nodeType and its static schema fields, return a new array
 * with dynamic options injected where applicable.
 */
export function useDynamicSchemaFields(
  nodeType: string,
  fields: SchemaField[],
): SchemaField[] {
  const agents = useAgentStore((s) => s.agents);
  const fetchAgents = useAgentStore((s) => s.fetchAgents);

  // Trigger a fetch if we haven't loaded agents yet
  useMemo(() => {
    if (nodeType === 'voice_agent' && agents.length === 0) {
      fetchAgents();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nodeType]);

  return useMemo(() => {
    if (nodeType !== 'voice_agent') return fields;

    return fields.map((field) => {
      if (field.name === 'agent_id' && field.type === 'select') {
        return {
          ...field,
          options: agents.map((a) => ({
            label: a.name,
            value: a.id,
          })),
        };
      }
      return field;
    });
  }, [nodeType, fields, agents]);
}
