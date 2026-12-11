import { ValidationError } from '@/lib/errors.js';
import { CompletionArgsSchema, type SupportedShell } from './schemas.js';

const BASH_COMPLETION = `###-begin-yargscli-completions-###
_yargscli_yargs_completions()
{
    local cur_word args type_list

    cur_word="\${COMP_WORDS[COMP_CWORD]}"
    args=("\${COMP_WORDS[@]}")

    type_list=$(yargscli --get-yargs-completions "\${args[@]}" 2>/dev/null)

    COMPREPLY=( $(compgen -W "\${type_list}" -- \${cur_word}) )

    if [ \${#COMPREPLY[@]} -eq 0 ]; then
      COMPREPLY=()
    fi

    return 0
}
complete -o bashdefault -o default -F _yargscli_yargs_completions yargscli
###-end-yargscli-completions-###`;

const ZSH_COMPLETION = `#compdef yargscli
###-begin-yargscli-completions-###
_yargscli_yargs_completions()
{
  local reply
  local si=$IFS
  IFS=$'\\n' reply=($(COMP_CWORD="$((CURRENT-1))" COMP_LINE="$BUFFER" COMP_POINT="$CURSOR" yargscli --get-yargs-completions "\${words[@]}"))
  IFS=$si
  _describe 'values' reply
}
compdef _yargscli_yargs_completions yargscli
###-end-yargscli-completions-###`;

const FISH_COMPLETION = `###-begin-yargscli-completions-###
function __yargscli_complete
  set -l cmd (commandline -opc)
  set -l cur (commandline -ct)
  yargscli --get-yargs-completions $cmd $cur 2>/dev/null
end

complete -c yargscli -f -a "(__yargscli_complete)"
###-end-yargscli-completions-###`;

const POWERSHELL_COMPLETION = `###-begin-yargscli-completions-###
Register-ArgumentCompleter -Native -CommandName yargscli -ScriptBlock {
    param($wordToComplete, $commandAst, $cursorPosition)
    $tokens = $commandAst.CommandElements | ForEach-Object { $_.Extent.Text }
    if ($wordToComplete -eq '') {
        $tokens += ''
    }
    $completions = & yargscli --get-yargs-completions @tokens 2>$null
    $completions | Where-Object { $_ -like "$wordToComplete*" } | ForEach-Object {
        [System.Management.Automation.CompletionResult]::new($_, $_, 'ParameterValue', $_)
    }
}
###-end-yargscli-completions-###`;

const TEMPLATES: Record<SupportedShell, string> = {
  bash: BASH_COMPLETION,
  zsh: ZSH_COMPLETION,
  fish: FISH_COMPLETION,
  powershell: POWERSHELL_COMPLETION,
};

export function generateCompletionScript(rawInput: unknown): {
  shell: SupportedShell;
  script: string;
} {
  const parsed = CompletionArgsSchema.safeParse(rawInput);
  if (!parsed.success) {
    const msg = parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ');
    throw new ValidationError(msg);
  }

  return {
    shell: parsed.data.shell,
    script: TEMPLATES[parsed.data.shell],
  };
}
