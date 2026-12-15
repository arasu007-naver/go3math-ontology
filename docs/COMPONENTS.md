# 컴포넌트 용어집

## 사용법

프롬프트에서 컴포넌트 이름만 말하면(예: "GraphExplorer 고쳐줘") 아래 표에서 해당 파일을 바로 찾아 작업합니다.
항목 형식은 `- **이름**: \`상대경로\``이며, 경로는 저장소 루트 기준입니다. 이름은 export 이름이고, 문서는 파일 제목입니다.
새 컴포넌트·파일을 추가하거나 옮기거나 지우면 이 문서도 함께 고칩니다.

## 진입점

- **RootLayout**: `web/src/app/layout.tsx`
- **Home**: `web/src/app/page.tsx`
- **proxy**: `web/src/proxy.ts`
- **next.config**: `web/next.config.ts`
- **instrumentation**: `web/src/instrumentation.ts`

## 페이지

- **AgentPage**: `web/src/app/agent/page.tsx`
- **AsidePage**: `web/src/app/aside/page.tsx`
- **DictionaryPage**: `web/src/app/dictionary/page.tsx`
- **GraphPage**: `web/src/app/graph/page.tsx`
- **Legacy2OntologyPage**: `web/src/app/legacy2ontology/page.tsx`
- **Legacy2OntologyLoading**: `web/src/app/legacy2ontology/loading.tsx`
- **Exam2ConceptsPage**: `web/src/app/exam2concepts/page.tsx`
- **Problem2ConceptsPage**: `web/src/app/problem2concepts/page.tsx`
- **Index2ConceptsPage**: `web/src/app/index2concepts/page.tsx`
- **Concept2WebtoonPage**: `web/src/app/concept2webtoon/page.tsx`
- **BiblePage**: `web/src/app/concept2webtoon/bible/page.tsx` (별칭: 캐릭터 바이블 페이지)
- **WebtoonViewPage**: `web/src/app/concept2webtoon/view/[conceptId]/page.tsx` (별칭: 웹툰 뷰어, 게시된 웹툰 보기)
- **LoginPage**: `web/src/app/login/page.tsx`
- **MdViewerPage**: `web/src/app/md-viewer/page.tsx`
- **NetworkPage**: `web/src/app/network/page.tsx`
- **NodePage**: `web/src/app/node/page.tsx`
- **QuizViewerPage**: `web/src/app/quiz-viewer/page.tsx`
- **TablesPage**: `web/src/app/tables/page.tsx`
- **UtilitiesPage**: `web/src/app/utilities/page.tsx`
- **WorkLogPage**: `web/src/app/work-log/page.tsx`

## 공용 UI

- **AgentChat**: `web/src/components/AgentChat.tsx`
- **AppHeader**: `web/src/components/AppHeader.tsx`
- **BookBars**: `web/src/components/BookBars.tsx`
- **GraphForm**: `web/src/components/GraphForm.tsx`
- **MathView**: `web/src/components/MathView.tsx`
- **NetworkView**: `web/src/components/NetworkView.tsx`
- **NodeCard**: `web/src/components/NodeCard.tsx`
- **PreviewColumn**: `web/src/components/PreviewColumn.tsx`
- **SplitMdModal**: `web/src/components/SplitMdModal.tsx`
- **TableList**: `web/src/components/TableList.tsx`
- **TableRowModal**: `web/src/components/table-row-modal.tsx`
- **TocUnitForm**: `web/src/components/TocUnitForm.tsx`
- **Legacy2OntologyClient**: `web/src/components/l2o/Legacy2OntologyClient.tsx`
- **GroupEditDialog**: `web/src/components/l2o/GroupEditDialog.tsx`
- **HistoryDialog**: `web/src/components/l2o/HistoryDialog.tsx`
- **JobProgress**: `web/src/components/l2o/JobProgress.tsx`
- **MigrateAllDialog**: `web/src/components/l2o/MigrateAllDialog.tsx`
- **UnitDecisionDialog**: `web/src/components/l2o/UnitDecisionDialog.tsx`
- **ChapterDecisionDialog**: `web/src/components/l2o/ChapterDecisionDialog.tsx`
- **Exam2ConceptsClient**: `web/src/components/e2c/Exam2ConceptsClient.tsx`
- **E2cJobBar**: `web/src/components/e2c/E2cJobBar.tsx`
- **ErrorMessageModal**: `web/src/components/e2c/ErrorMessageModal.tsx`
- **ProblemLeft**: `web/src/components/e2c/ProblemLeft.tsx`
- **ProblemRight**: `web/src/components/e2c/ProblemRight.tsx`
- **Problem2ConceptsClient**: `web/src/components/p2c/Problem2ConceptsClient.tsx`
- **ConceptSearchDock**: `web/src/components/p2c/ConceptSearchDock.tsx`
- **Index2ConceptsClient**: `web/src/components/i2c/Index2ConceptsClient.tsx`
- **Concept2WebtoonClient**: `web/src/components/c2w/Concept2WebtoonClient.tsx`
- **RollbackWebtoonButton**: `web/src/components/c2w/RollbackWebtoonButton.tsx` (별칭: 이 버전으로 되돌리기)
- **CartoonFabButton**: `web/src/components/c2w/CartoonFab.tsx` (별칭: 카툰 FAB, useC2wJob, C2wStatusLine)
- **BibleReviewClient**: `web/src/components/c2w/BibleReviewClient.tsx` (별칭: 캐릭터 바이블 검토 화면)
- **WebtoonScriptListModal**: `web/src/components/c2w/WebtoonScriptListModal.tsx` (별칭: 이전 작업 목록, 원고 목록 모달)
- **EditEplModal**: `web/src/components/c2w/EditEplModal.tsx` (별칭: 에피소드 추가 모달, epl 추가, 패널 추가 모달)

## 시각화

- **GraphExplorer**: `web/src/components/graph/GraphExplorer.tsx`
- **GraphCanvas**: `web/src/components/graph/GraphCanvas.tsx`
- **GraphInspector**: `web/src/components/graph/GraphInspector.tsx`
- **GraphLeftSidebar**: `web/src/components/graph/GraphLeftSidebar.tsx`
- **GraphLegendBar**: `web/src/components/graph/GraphLegendBar.tsx`
- **GraphToolbar**: `web/src/components/graph/GraphToolbar.tsx`
- **GraphLayouts**: `web/src/components/graph/layouts.ts`
- **knowledge_graph_math_chapters.html**: `knowledge_graph_math_chapters.html`

## 데이터

- **schema.sql**: `web/db/schema.sql`
- **l2o-schema.sql**: `web/db/l2o-schema.sql`
- **e2c-schema.sql**: `web/db/e2c-schema.sql`
- **e2c-schema.md**: `docs/e2c-schema.md`
- **jev-api.md**: `docs/jev-api.md`
- **e2cSchemaNames**: `web/src/lib/e2c/schema-names.ts`
- **db-setup-e2c**: `web/scripts/db-setup-e2c.mjs`
- **e2c .env.example**: `web/.env.example`
- **p2c-schema.sql**: `web/db/p2c-schema.sql`
- **p2c-schema.md**: `docs/p2c-schema.md`
- **p2cSchemaNames**: `web/src/lib/p2c/schema-names.ts`
- **db-setup-p2c**: `web/scripts/db-setup-p2c.mjs`
- **i2c-schema.sql**: `web/db/i2c-schema.sql`
- **i2c-schema.md**: `docs/i2c-schema.md`
- **i2c-spec**: `docs/specs/index2concepts.md`
- **i2cSchemaNames**: `web/src/lib/i2c/schema-names.ts`
- **db-setup-i2c**: `web/scripts/db-setup-i2c.mjs`
- **c2w-schema.sql**: `web/db/c2w-schema.sql`
- **c2w-worklog.sql**: `web/db/c2w-worklog.sql`
- **c2w-schema.md**: `docs/c2w-schema.md`
- **c2wSchemaNames**: `web/src/lib/c2w/schema-names.ts`
- **db-setup-c2w**: `web/scripts/db-setup-c2w.mjs`
- **db-import-book-indices**: `web/scripts/db-import-book-indices.ts`
- **curriculum-seed.json**: `web/db/curriculum-seed.json`
- **level-high.json**: `web/db/level-high.json`
- **level-middle.json**: `web/db/level-middle.json`
- **level-prereq.json**: `web/db/level-prereq.json`
- **viaedu-junghak1-to-giha.json**: `resources/viaedu-junghak1-to-giha.json`
- **subject-grades.json**: `scripts/migrate-math-concepts/subject-grades.json`
- **PSS-dictionary.json**: `docs/ontology/PSS-dictionary.json`
- **PSS-flashcards.json**: `docs/ontology/PSS-flashcards.json`
- **PSS-indices.json**: `docs/ontology/PSS-indices.json`
- **PSS-quizzes.json**: `docs/ontology/PSS-quizzes.json`
- **수학독본-전체-dictionary.json**: `docs/ontology/수학독본-전체-dictionary.json`
- **수학독본-전체-flashcard.json**: `docs/ontology/수학독본-전체-flashcard.json`
- **수학독본-전체-indices.json**: `docs/ontology/수학독본-전체-indices.json`
- **수학독본-전체-quizzes.json**: `docs/ontology/수학독본-전체-quizzes.json`
- **이론수학대전-dictionary.json**: `docs/ontology/이론수학대전-dictionary.json`
- **이론수학대전-flashcard.json**: `docs/ontology/이론수학대전-flashcard.json`
- **이론수학대전-indices.json**: `docs/ontology/이론수학대전-indices.json`
- **이론수학대전-quizzes.json**: `docs/ontology/이론수학대전-quizzes.json`
- **SampleQuiz**: `web/src/lib/sample-quiz.ts`
- **Types**: `web/src/lib/types.ts`
- **L2oTypes**: `web/src/lib/l2o/types.ts`

## 상태

해당 없음 (전역 상태 관리 라이브러리·Context를 쓰지 않음)

## API

- **api**: `web/src/lib/api.ts`
- **ocrApi**: `web/src/lib/ocrApi.ts`
- **officeManager**: `web/src/lib/server/officeManager.ts`
- **mathpix**: `web/src/lib/server/mathpix.ts`
- **s3**: `web/src/lib/server/s3.ts`
- **workLog**: `web/src/lib/server/workLog.ts`
- **embedding**: `web/src/lib/server/embedding.ts`
- **localLlm**: `web/src/lib/server/localLlm.ts`
- **jev**: `web/src/lib/server/jev.ts`
- **claudeSelector**: `web/src/lib/server/selectors/claude.ts`
- **geminiSelector**: `web/src/lib/server/selectors/gemini.ts`
- **jevSelector**: `web/src/lib/server/selectors/jev.ts`
- **selectorCommon**: `web/src/lib/server/selectors/common.ts`
- **graphDb**: `web/src/lib/graphDb.ts`
- **dictionaryDb**: `web/src/lib/dictionaryDb.ts`
- **legacyDb**: `web/src/lib/server/legacyDb.ts`
- **kgGraphQueries**: `web/src/lib/server/kgGraphQueries.ts`
- **l2oDb**: `web/src/lib/server/l2oDb.ts`
- **l2oPool**: `web/src/lib/server/l2oPool.ts`
- **l2oDedupe**: `web/src/lib/server/l2oDedupe.ts`
- **l2oJobs**: `web/src/lib/server/l2oJobs.ts`
- **l2oKg**: `web/src/lib/server/l2oKg.ts`
- **l2oOverride**: `web/src/lib/server/l2oOverride.ts`
- **l2oSelect**: `web/src/lib/server/l2oSelect.ts`
- **l2oUnits**: `web/src/lib/server/l2oUnits.ts`
- **l2oBind**: `web/src/lib/server/l2oBind.ts`
- **e2cLegacyDb**: `web/src/lib/server/e2cLegacyDb.ts`
- **e2cPipeline**: `web/src/lib/server/e2cPipeline.ts`
- **e2cJobs**: `web/src/lib/server/e2cJobs.ts`
- **e2cOverride**: `web/src/lib/server/e2cOverride.ts`
- **e2cService**: `web/src/lib/server/e2cService.ts`
- **e2cQueries**: `web/src/lib/server/e2cQueries.ts`
- **e2cApiRoutes**: `web/src/app/api/e2c`
- **e2cAdapterTypes**: `web/src/lib/e2c/adapters/types.ts`
- **e2cJevAdapter**: `web/src/lib/e2c/adapters/jev.ts`
- **e2cClaudeAdapter**: `web/src/lib/e2c/adapters/claude.ts`
- **e2cGeminiAdapter**: `web/src/lib/e2c/adapters/gemini.ts`
- **e2cBatchClaude**: `web/src/lib/e2c/adapters/batch/claude.ts`
- **e2cBatchGemini**: `web/src/lib/e2c/adapters/batch/gemini.ts`
- **p2cQueries**: `web/src/lib/server/p2cQueries.ts`
- **p2cApiRoutes**: `web/src/app/api/p2c`
- **l2oFixRequestRoute**: `web/src/app/api/l2o/fix-request/route.ts`
- **i2cFixRequestRoute**: `web/src/app/api/i2c/fix-request/route.ts`
- **fixRequestHelper**: `web/src/lib/p2c/fixRequest.ts`
- **p2cClaudeExtractor**: `web/src/lib/p2c/adapters/claude.ts`
- **p2cGeminiExtractor**: `web/src/lib/p2c/adapters/gemini.ts`
- **p2cJevAdapter**: `web/src/lib/p2c/adapters/jev.ts`
- **p2cParse**: `web/src/lib/p2c/adapters/parse.ts`
- **p2cBatchExtractors**: `web/src/lib/p2c/adapters/batch.ts`
- **p2cBatchRun**: `web/src/lib/p2c/batchRun.ts`
- **p2cDb**: `web/src/lib/p2c/server/db.ts`
- **p2cKg**: `web/src/lib/p2c/server/kg.ts`
- **p2cLegacy**: `web/src/lib/p2c/server/legacy.ts`
- **p2cStore**: `web/src/lib/p2c/server/store.ts`
- **p2cServerReport**: `web/src/lib/p2c/server/report.ts`
- **p2cMain**: `web/src/lib/p2c/server/main.ts`
- **p2c CLI**: `web/scripts/p2c.ts`
- **i2cQueries**: `web/src/lib/server/i2cQueries.ts`
- **i2cApiRoutes**: `web/src/app/api/i2c`
- **i2cGeminiBinder**: `web/src/lib/i2c/adapters/gemini.ts`
- **i2cClaudeBinder**: `web/src/lib/i2c/adapters/claude.ts`
- **i2cJevAdapter**: `web/src/lib/i2c/adapters/jev.ts`
- **i2cParse**: `web/src/lib/i2c/adapters/parse.ts`
- **i2cDb**: `web/src/lib/i2c/server/db.ts`
- **i2cKg**: `web/src/lib/i2c/server/kg.ts`
- **i2cStore**: `web/src/lib/i2c/server/store.ts`
- **i2cServerReport**: `web/src/lib/i2c/server/report.ts`
- **i2cMain**: `web/src/lib/i2c/server/main.ts`
- **i2c CLI**: `web/scripts/i2c.ts`
- **c2wService**: `web/src/lib/server/c2wService.ts`
- **c2wManuscript**: `web/src/lib/c2w/manuscript.ts` (별칭: buildManuscript, 원고 템플릿)
- **c2wBeats**: `web/src/lib/c2w/beats.ts` (별칭: beatSpec, detectTemplate, extractImages, modelManuscript, 템플릿별 beat 구성, 원고 이미지 추출)
- **c2wBoardImage**: `web/src/lib/c2w/boardImage.ts` (별칭: fetchBoardImage, isBlockedAddress, 판서 이미지 받기)
- **c2wStoryboardEdit**: `web/src/lib/c2w/storyboardEdit.ts` (별칭: insertEpisode, insertPanels, parsePanelsInput, 패널 앞에 추가)
- **c2wBibleService**: `web/src/lib/server/c2wBibleService.ts`
- **c2wViewer**: `web/src/lib/c2w/viewer.ts` (별칭: viewerEpisodes)
- **c2wViewerService**: `web/src/lib/server/c2wViewerService.ts` (별칭: publishedWebtoonView, webtoonVersions, 이전 버전 보기, rollbackWebtoon)
- **c2wImageService**: `web/src/lib/server/c2wImageService.ts` (별칭: 웹 렌더·합성 버튼, planStep, startStep, publishNow, 웹 게시)
- **c2wApiRoutes**: `web/src/app/api/c2w`
- **c2wBibleGenerateRoute**: `web/src/app/api/c2w/bible/generate/route.ts` (별칭: 웹 바이블 시트 생성)
- **c2wManuscriptsRoute**: `web/src/app/api/c2w/manuscripts/route.ts`
- **c2wPublishRoute**: `web/src/app/api/c2w/jobs/[conceptId]/publish/route.ts` (별칭: 게시하고 보기)
- **c2wRollbackRoute**: `web/src/app/api/c2w/jobs/[conceptId]/rollback/route.ts` (별칭: 게시 되돌리기)
- **webtoonsApiRoute**: `web/src/app/api/webtoons/[conceptId]/route.ts`
- **c2wTypes**: `web/src/lib/c2w/types.ts`
- **c2wBundle**: `web/src/lib/c2w/bundle.ts`
- **c2wLatex**: `web/src/lib/c2w/latex.ts`
- **c2wValidate**: `web/src/lib/c2w/validate.ts`
- **c2wPrompt**: `web/src/lib/c2w/prompt.ts`
- **c2wLayout**: `web/src/lib/c2w/layout.ts`
- **c2wBible**: `web/src/lib/c2w/bible.ts` (별칭: DEFAULT_BIBLE, 캐릭터 바이블, sheetSpecs, pickReferences)
- **c2wBibleRunner**: `web/src/lib/c2w/bibleRunner.ts` (별칭: runBible, approveBible, loadBibleForRender, memoryBibleStore)
- **c2wBibleImages**: `web/src/lib/c2w/server/bibleImages.ts` (별칭: loadProvidedImages, 바이블 참조 그림 읽기)
- **c2wCharacterImages**: `web/assets/c2w/characters` (별칭: 캐릭터 전신 참조 그림, teacher.png, seoyeon.png, minjun.png)
- **c2wRaster**: `web/src/lib/c2w/raster.ts` (별칭: sharpRasterizer, 합성 래스터화, measureText, bubbleShape)
- **c2wMathSvg**: `web/src/lib/c2w/mathSvg.ts` (별칭: mathToSvg, MathJax SVG)
- **c2wRunner**: `web/src/lib/c2w/runner.ts`
- **c2wMask**: `web/src/lib/c2w/mask.ts`
- **c2wCli**: `web/src/lib/c2w/cli.ts`
- **c2wMemoryStore**: `web/src/lib/c2w/memoryStore.ts`
- **c2wTestkit**: `web/src/lib/c2w/testkit.ts`
- **c2wGeminiText**: `web/src/lib/c2w/adapters/gemini.ts`
- **c2wClaudeText**: `web/src/lib/c2w/adapters/claude.ts`
- **c2wGeminiImage**: `web/src/lib/c2w/adapters/image.ts`
- **c2wOpenAIImage**: `web/src/lib/c2w/adapters/openaiImage.ts` (별칭: createOpenAIImage, GPT Image 어댑터)
- **c2wTextDetector**: `web/src/lib/c2w/adapters/detect.ts` (별칭: createGeminiDetector, 이미지 안 글자 검출)
- **c2wTextCheck**: `web/src/lib/c2w/textCheck.ts` (별칭: checkText, qa_vision 기록)
- **c2wMockAdapters**: `web/src/lib/c2w/adapters/mock.ts`
- **c2wParse**: `web/src/lib/c2w/adapters/parse.ts`
- **c2wKg**: `web/src/lib/c2w/server/kg.ts`
- **c2wStore**: `web/src/lib/c2w/server/store.ts`
- **c2wModels**: `web/src/lib/c2w/server/models.ts`
- **c2wS3**: `web/src/lib/c2w/server/s3.ts`
- **c2wBibleStore**: `web/src/lib/c2w/server/bibleStore.ts` (별칭: pgBibleStore)
- **c2wMain**: `web/src/lib/c2w/server/main.ts`
- **c2w CLI**: `web/scripts/c2w.ts`
- **agentPrompt**: `web/src/lib/server/agentPrompt.ts`
- **agentQuery**: `web/src/lib/server/agentQuery.ts`
- **agentTemplates**: `web/src/lib/server/agentTemplates.ts`
- **dictionaryPipeline**: `web/src/lib/server/dictionaryPipeline.ts`
- **serverConceptOrder**: `web/src/lib/server/conceptOrder.ts`
- **auth**: `web/src/lib/server/auth.ts`
- **session**: `web/src/lib/server/session.ts`
- **requestGuards**: `web/src/lib/server/requestGuards.ts`
- **remoteText**: `web/src/lib/server/remoteText.ts`
- **API 라우트 루트**: `web/src/app/api`

## 유틸

- **bookIndices**: `web/src/lib/bookIndices.ts`
- **bookIndicesFile**: `web/src/lib/bookIndicesFile.ts`
- **conceptOrder**: `web/src/lib/conceptOrder.ts`
- **format**: `web/src/lib/format.ts`
- **toc**: `web/src/lib/toc.ts`
- **p2cDockWidth**: `web/src/lib/p2c/dockWidth.ts`
- **l2oDedupeUtil**: `web/src/lib/l2o/dedupe.ts`
- **l2oUnitsUtil**: `web/src/lib/l2o/units.ts`
- **l2oUnitTree**: `web/src/lib/l2o/unitTree.ts`
- **l2oBindPlan**: `web/src/lib/l2o/bind.ts`
- **e2cPrecedence**: `web/src/lib/e2c/precedence.ts`
- **e2cVote**: `web/src/lib/e2c/vote.ts`
- **e2cReview**: `web/src/lib/e2c/review.ts`
- **e2cHash**: `web/src/lib/e2c/hash.ts`
- **e2cPreprocess**: `web/src/lib/e2c/preprocess.ts`
- **e2cSubjectMap**: `web/src/lib/e2c/subjectMap.ts`
- **e2cRetry**: `web/src/lib/e2c/retry.ts`
- **e2cPromptBuild**: `web/src/lib/e2c/promptBuild.ts`
- **e2cCost**: `web/src/lib/e2c/cost.ts`
- **e2cConfig**: `web/src/lib/e2c/config.ts`
- **e2cTypes**: `web/src/lib/e2c/types.ts`
- **e2cCandidates**: `web/src/lib/e2c/candidates.ts`
- **e2cEmbedCache**: `web/src/lib/e2c/embedCache.ts`
- **e2cSemaphore**: `web/src/lib/e2c/semaphore.ts`
- **e2cPilot**: `web/src/lib/e2c/pilot.ts`
- **e2cReport**: `web/src/lib/e2c/report.ts`
- **e2cTestkit**: `web/src/lib/e2c/testkit.ts`
- **p2cTypes**: `web/src/lib/p2c/types.ts`
- **p2cOrder**: `web/src/lib/p2c/order.ts`
- **p2cDecide**: `web/src/lib/p2c/decide.ts`
- **p2cPrompt**: `web/src/lib/p2c/prompt.ts`
- **p2cInput**: `web/src/lib/p2c/input.ts`
- **p2cCandidates**: `web/src/lib/p2c/candidates.ts`
- **p2cCost**: `web/src/lib/p2c/cost.ts`
- **p2cMask**: `web/src/lib/p2c/mask.ts`
- **p2cRunner**: `web/src/lib/p2c/runner.ts`
- **p2cMemoryStore**: `web/src/lib/p2c/memoryStore.ts`
- **p2cOverride**: `web/src/lib/p2c/override.ts`
- **p2cAssign**: `web/src/lib/p2c/assign.ts`
- **p2cReport**: `web/src/lib/p2c/report.ts`
- **p2cCli**: `web/src/lib/p2c/cli.ts`
- **p2cTestkit**: `web/src/lib/p2c/testkit.ts`
- **pageNumbers**: `web/src/lib/p2c/pageNumbers.ts`
- **i2cTypes**: `web/src/lib/i2c/types.ts`
- **i2cInput**: `web/src/lib/i2c/input.ts`
- **i2cCandidates**: `web/src/lib/i2c/candidates.ts`
- **i2cDecide**: `web/src/lib/i2c/decide.ts`
- **i2cPrompt**: `web/src/lib/i2c/prompt.ts`
- **i2cRunner**: `web/src/lib/i2c/runner.ts`
- **i2cMemoryStore**: `web/src/lib/i2c/memoryStore.ts`
- **i2cOverride**: `web/src/lib/i2c/override.ts`
- **i2cApply**: `web/src/lib/i2c/apply.ts`
- **i2cReport**: `web/src/lib/i2c/report.ts`
- **i2cCli**: `web/src/lib/i2c/cli.ts`
- **i2cTestkit**: `web/src/lib/i2c/testkit.ts`

## 문서

- **Go3 Math Ontology Design Spec**: `DESIGN.md`
- **조회 에이전트 명세: Neo4j**: `agent-spec.md`
- **Level 명세**: `level-spec.md`
- **Level 1 명세**: `spec-level-1.md`
- **Go3 Math Ontology**: `go3math-ontology-26-10-05.md`
- **exam_problems2concepts**: `specs/exam_problems2concepts.md`
- **problem2concepts — 기출문제 → 개념 연동 구현 스펙 (v1.0)**: `docs/specs/207.md`
- **index2concepts — 색인 → 개념 바인딩 스펙 (v1.0)**: `docs/specs/index2concepts.md`
- **concept2webtoon — 개념 웹툰 파이프라인 (v1.0)**: `docs/specs/concept2webtoon.md`
- **c2w 저작권·라이선스 메모**: `docs/c2w-licensing.md`
- **legacy2ontology: 선택한 개념들을 한 단원에 연결하는 ChapterDecisionDialog**: `docs/specs/chapter-decision-dialog.md`
- **ChapterDecisionDialog Implementation Plan**: `docs/superpowers/plans/2026-12-05-chapter-decision-dialog.md`
- **실행 가이드: NotebookLM 단원 콘텐츠 자동화**: `specs/execution-spec.md`
- **Knowledge Graph DB 시각화 페이지 스펙**: `specs/knowledge-graph-visualization.md`
- **math-concepts-to-kg-mapping-spec**: `specs/math-concepts-to-kg-mapping-spec.md`
- **math_concepts2ontology**: `specs/math_concepts2ontology.md`
- **notebooklm-chapter-content-automation-spec**: `specs/notebooklm-chapter-content-automation-spec.md`
- **색인통합프롬프트**: `specs/색인통합프롬프트.md`
- **수학내적프롬프트**: `specs/수학내적프롬프트.md`
- **수학외적프롬프트**: `specs/수학외적프롬프트.md`
- **NotebookLM & 온톨로지 딕셔너리 구축 가이드**: `web/notebooklm.md`
- **go3math-ontology web**: `web/README.md`
