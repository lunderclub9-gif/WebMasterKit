import { DevConverterTool, type ToolWorkspaceProps } from './tools/DevConverterTools';
import { TextSeoTool } from './tools/TextSeoTools';

const DEV_AND_CONVERTER_IDS = new Set([
  'json-formatter',
  'yaml-json-converter',
  'csv-json-converter',
  'base64-codec',
  'url-codec',
  'regex-tester',
  'html-formatter',
  'css-formatter',
  'html-entities',
]);

export function ToolWorkspace(props: ToolWorkspaceProps) {
  if (DEV_AND_CONVERTER_IDS.has(props.toolId)) {
    return <DevConverterTool key={`${props.toolId}-${props.handoffData ?? ''}`} {...props} />;
  }
  return <TextSeoTool key={`${props.toolId}-${props.handoffData ?? ''}`} {...props} />;
}
