import Star from './Star.jsx'

// items：要顯示的項目（'phrase' 或例句 ID），不傳就全部顯示。沒有 'phrase' 時，片語只當標題、不顯示中文
export default function PhraseContent({ phrase, items }) {
  const shows = (item) => !items || items.includes(item)
  return (
    <>
      <div className="phrase-head">
        <div className="phrase-title">
          <h2 lang="en">{phrase.phrase}</h2>
          <Star type="phrase" id={phrase.id} label="片語" />
        </div>
        {shows('phrase') && <p className="phrase-meaning">{phrase.meaning}</p>}
      </div>
      {phrase.examples.map(
        (example, i) =>
          shows(example.id) && (
            <section key={example.id} className="example">
              <div className="example-en">
                <p lang="en">{example.en}</p>
                <Star type="example" id={example.id} label={`例句 ${i + 1}`} />
              </div>
              <p className="example-zh">{example.zh}</p>
            </section>
          ),
      )}
    </>
  )
}
