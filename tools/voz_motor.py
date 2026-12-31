import sherpa_onnx, soundfile as sf, sys, time
D='/home/claude/src3d/tts/'
def es():
    v=D+'vits-piper-es_AR-daniela-high/'
    return sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(vits=sherpa_onnx.OfflineTtsVitsModelConfig(model=v+'es_AR-daniela-high.onnx',lexicon='',data_dir=v+'espeak-ng-data',tokens=v+'tokens.txt',noise_scale=0.667,noise_scale_w=0.8,length_scale=1.0),num_threads=1),max_num_sentences=1))
def es():
    v=D+'kokoro-multi-lang-v1_0/'
    return sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(kokoro=sherpa_onnx.OfflineTtsKokoroModelConfig(model=v+'model.onnx',voices=v+'voices.bin',tokens=v+'tokens.txt',data_dir=v+'espeak-ng-data',lexicon='',dict_dir=v+'dict',lang='es-419'),num_threads=2),max_num_sentences=1))
def en():
    v=D+'kokoro-multi-lang-v1_0/'
    return sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(kokoro=sherpa_onnx.OfflineTtsKokoroModelConfig(model=v+'model.onnx',voices=v+'voices.bin',tokens=v+'tokens.txt',data_dir=v+'espeak-ng-data',lexicon=v+'lexicon-us-en.txt,'+v+'lexicon-zh.txt',dict_dir=v+'dict'),num_threads=1),max_num_sentences=1))
def whisper(lang):
    v=D+'sherpa-onnx-whisper-base/'
    return sherpa_onnx.OfflineRecognizer.from_whisper(encoder=v+'base-encoder.int8.onnx',decoder=v+'base-decoder.int8.onnx',tokens=v+'base-tokens.txt',language=lang,num_threads=1)
def stt(r,wav,sr):
    s=r.create_stream(); s.accept_waveform(sr,wav); r.decode_stream(s); return s.result.text
if __name__=='__main__':
    t=time.time(); T=es(); a=T.generate('El granjero tiene un lobo, una oveja y una plantita. En la balsa entra él y uno solo de los tres.',sid=0,speed=1.0); print('es',a.sample_rate,len(a.samples)/a.sample_rate,time.time()-t); sf.write('t_es.wav',a.samples,a.sample_rate); print(stt(whisper('es'),a.samples,a.sample_rate))
    t=time.time(); T=en(); a=T.generate('The farmer has a wolf, a sheep and a plant. The raft fits him and only one of the three.',sid=3,speed=1.0); print('en',a.sample_rate,len(a.samples)/a.sample_rate,time.time()-t); sf.write('t_en.wav',a.samples,a.sample_rate); print(stt(whisper('en'),a.samples,a.sample_rate))
