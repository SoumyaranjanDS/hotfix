import { BossPost } from './BossPost';
import { McqPost } from './McqPost';
import { TypeTheFixPost } from './TypeTheFixPost';
import { WhatPrintsPost } from './WhatPrintsPost';
import {
  AddComponentPost,
  ArrangeCodePost,
  CommandTypePost,
  ComplexityCallPost,
  EdgeCaseHuntPost,
  FillBlankPost,
  FixBugPost,
  MatchNodesPost,
  PredictOutputPost,
  QueryBuilderPost,
  ReadErrorPost,
  RefactorPickPost,
  ShortAnswerPost,
  SpotLinePost,
  TrueOrMythPost,
  WorkflowDesignPost,
} from './UniversalStylePosts';

export const POST_TYPE_REGISTRY = {
  mcq: { label: 'Multiple Choice', Component: McqPost },
  'what-prints': { label: 'What Prints?', Component: WhatPrintsPost },
  'type-the-fix': { label: 'Code Fix', Component: TypeTheFixPost },
  'predict-output': { label: 'Predict Output', Component: PredictOutputPost },
  'fill-blank': { label: 'Fill Blank', Component: FillBlankPost },
  'spot-line': { label: 'Spot the Bug', Component: SpotLinePost },
  'fix-bug': { label: 'Fix the Bug', Component: FixBugPost },
  'true-or-myth': { label: 'True or Myth', Component: TrueOrMythPost },
  'match-nodes': { label: 'Match Nodes', Component: MatchNodesPost },
  'arrange-code': { label: 'Arrange Code', Component: ArrangeCodePost },
  'workflow-design': { label: 'Workflow Design', Component: WorkflowDesignPost },
  'read-error': { label: 'Read Error', Component: ReadErrorPost },
  'refactor-pick': { label: 'Refactor Pick', Component: RefactorPickPost },
  'edge-case-hunt': { label: 'Edge Case Hunt', Component: EdgeCaseHuntPost },
  'short-answer': { label: 'Short Answer', Component: ShortAnswerPost },
  'command-type': { label: 'Command Type', Component: CommandTypePost },
  'complexity-call': { label: 'Complexity Call', Component: ComplexityCallPost },
  'add-component': { label: 'Add Component', Component: AddComponentPost },
  'query-builder': { label: 'Query Builder', Component: QueryBuilderPost },
  'boss-post': { label: 'Boss Gate', Component: BossPost },
};

export function getPostRenderer(postType) {
  return POST_TYPE_REGISTRY[postType] || null;
}
