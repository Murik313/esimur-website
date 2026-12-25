const CareEngine = (() => {
    const config = Object.freeze({
        mode:'smart',
        externalAI:false,
        translation:false,
        fallback:true
    });

    async function answer(question){
        return {
            ...CareAssistant.answer(question),
            source:'knowledge_base'
        };
    }

    function capabilities(){
        return {
            knowledgeBase:true,
            diagnostics:true,
            languages:['ru','en'],
            externalAI:config.externalAI,
            translation:config.translation,
            mode:config.mode
        };
    }

    return {answer,capabilities};
})();
